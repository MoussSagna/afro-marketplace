import type { Session as AuthSession, SupabaseClient } from '@supabase/supabase-js';
import {
  accountTypeSchema,
  changePasswordInputSchema,
  completeGoogleSignInInputSchema,
  DEMO_PASSWORD,
  forgotPasswordInputSchema,
  resendOtpInputSchema,
  resetPasswordInputSchema,
  signInInputSchema,
  signUpInputSchema,
  startGoogleSignInInputSchema,
  updateMeInputSchema,
  verifyOtpInputSchema,
} from '../../schemas';
import { DEFAULT_ACCOUNT_TYPE } from '../../rules/accountType';
import type { Session, User } from '../../types';
import { ApiError, type ApiClient } from '../ApiClient';
import {
  accountInactive,
  fromAuthError,
  fromDbError,
  invalidCode,
  invalidCredentials,
  parseInput,
  unauthenticated,
} from './errors';
import { PROFILE_COLUMNS, toUser, type ProfileRow } from './mappers';
import { PROVIDER_MEDIA_BUCKET } from './myProvider';
import { emptyFolder, storagePath, storePhoto } from './storage';

/** Les photos de profil : un dossier par compte dans ce dossier public de Storage. */
const AVATARS_BUCKET = 'avatars';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type AccountsApi = Pick<
  ApiClient,
  | 'listDemoAccounts'
  | 'signInAsDemo'
  | 'getMe'
  | 'updateMe'
  | 'markTutorialSeen'
  | 'dismissGettingStarted'
  | 'deleteMe'
  | 'changePassword'
  | 'signUp'
  | 'verifyOtp'
  | 'resendOtp'
  | 'signIn'
  | 'signOut'
  | 'forgotPassword'
  | 'resetPassword'
  | 'startGoogleSignIn'
  | 'completeGoogleSignIn'
>;

/**
 * S2 : comptes, connexion et inscription sur Supabase Auth.
 *
 * - Supabase Auth garde l'email, le mot de passe et envoie les codes à 6 chiffres.
 * - Le reste du compte est dans la table `profiles` (créée par un trigger à l'inscription).
 * - Le client supabase-js garde lui-même la session (jeton) : le `token` renvoyé dans
 *   `Session` est le jeton d'accès, pour que les apps sachent qu'une session est ouverte.
 */
export function accountsApi(supabase: SupabaseClient): AccountsApi {
  /*
   * « Mot de passe oublié » se fait en deux appels : verifyOtp (le code) puis resetPassword.
   * Chez Supabase, vérifier le code l'UTILISE et ouvre une session : on retient donc pour
   * quel email le code a déjà été vérifié, et resetPassword n'a plus qu'à changer le mot de passe.
   */
  let recoveredEmail: string | null = null;

  async function loadProfile(userId: string): Promise<User> {
    const { data, error } = await supabase
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .eq('id', userId)
      .maybeSingle<ProfileRow>();
    if (error) throw fromDbError(error);
    if (!data) throw unauthenticated();
    return toUser(data);
  }

  async function currentUserId(): Promise<string> {
    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user.id;
    if (!userId) throw unauthenticated();
    return userId;
  }

  /** La session de nos apps à partir de celle de Supabase, en refusant les comptes bloqués. */
  async function toSession(authSession: AuthSession | null): Promise<Session> {
    if (!authSession) throw unauthenticated();
    const user = await loadProfile(authSession.user.id);
    if (user.status !== 'active') {
      await supabase.auth.signOut({ scope: 'local' });
      throw user.status === 'deleted' ? invalidCredentials() : accountInactive();
    }
    return { user, token: authSession.access_token };
  }

  async function signInWithPassword(email: string, password: string): Promise<Session> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw fromAuthError(error);
    return toSession(data.session);
  }

  /** Vérifie le code de « mot de passe oublié » (le code est utilisé, une session s'ouvre). */
  async function verifyRecoveryCode(email: string, code: string): Promise<void> {
    const { error } = await supabase.auth.verifyOtp({ email, token: code, type: 'recovery' });
    if (error) throw error.code === 'otp_expired' ? invalidCode() : fromAuthError(error);
    recoveredEmail = email;
  }

  return {
    // ------------------------------------------------------------ Connexion de démo
    async listDemoAccounts() {
      const { data, error } = await supabase
        .from('demo_accounts')
        .select('user_id, label, description, account_type, is_admin')
        .order('position');
      if (error) throw fromDbError(error);
      return data.map((row) => ({
        userId: row.user_id as string,
        label: row.label as string,
        description: row.description as string,
        accountType: accountTypeSchema.parse(row.account_type),
        isAdmin: row.is_admin === true,
      }));
    },

    async signInAsDemo(userId) {
      const unknown = () => new ApiError(404, 'Ce compte de démo n’existe pas.', 'unknown_account');
      // Un identifiant qui n'est pas un uuid (ex. « user-aissatou » des mocks) n'existe pas ici.
      if (!UUID.test(userId)) throw unknown();
      const { data, error } = await supabase
        .from('demo_accounts')
        .select('email')
        .eq('user_id', userId)
        .maybeSingle<{ email: string }>();
      if (error) throw fromDbError(error);
      if (!data) throw unknown();
      return signInWithPassword(data.email, DEMO_PASSWORD);
    },

    // ------------------------------------------------------------ Inscription
    async signUp(input) {
      const { email, firstName, lastName, password, accountType } = parseInput(
        signUpInputSchema,
        input,
      );
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        // Le trigger handle_new_user lit le prénom, le nom et le type de compte (V2-1a) dans ces métadonnées.
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
            account_type: accountType ?? DEFAULT_ACCOUNT_TYPE,
          },
        },
      });
      if (error) throw fromAuthError(error);
      // Supabase ne dit pas « email déjà pris » (pour ne pas révéler qui est inscrit) :
      // il renvoie un compte sans identité. On le traduit comme le faux serveur.
      if (data.user && data.user.identities?.length === 0) {
        throw new ApiError(
          409,
          'Un compte existe déjà avec cet email. Connecte-toi.',
          'email_taken',
        );
      }
      // « Confirm email » coupé dans Supabase : pas de code, la session est déjà ouverte.
      if (data.session) return { email, session: await toSession(data.session) };
      return { email };
    },

    async verifyOtp(input) {
      const { email, code, purpose } = parseInput(verifyOtpInputSchema, input);
      if (purpose === 'reset-password') {
        await verifyRecoveryCode(email, code);
        return null;
      }
      const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: 'email' });
      if (error) throw error.code === 'otp_expired' ? invalidCode() : fromAuthError(error);
      return toSession(data.session);
    },

    async resendOtp(input) {
      const { email, purpose } = parseInput(resendOtpInputSchema, input);
      const { error } =
        purpose === 'sign-up'
          ? await supabase.auth.resend({ type: 'signup', email })
          : await supabase.auth.resetPasswordForEmail(email);
      if (error) throw fromAuthError(error);
    },

    // ------------------------------------------------------------ Connexion
    async signIn(input) {
      const { email, password } = parseInput(signInInputSchema, input);
      return signInWithPassword(email, password);
    },

    async signOut() {
      recoveredEmail = null;
      // « local » : ferme la session de cet appareil seulement.
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) throw fromAuthError(error);
    },

    async forgotPassword(input) {
      const { email } = parseInput(forgotPasswordInputSchema, input);
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      // Toujours la même réponse (on ne révèle pas si le compte existe), sauf si on insiste trop.
      if (error?.code === 'over_email_send_rate_limit') throw fromAuthError(error);
    },

    async resetPassword(input) {
      const { email, code, password } = parseInput(resetPasswordInputSchema, input);
      if (recoveredEmail !== email) await verifyRecoveryCode(email, code);
      const { data, error } = await supabase.auth.updateUser({ password });
      if (error) throw fromAuthError(error);
      recoveredEmail = null;
      const { data: current } = await supabase.auth.getSession();
      if (current.session?.user.id !== data.user.id) throw unauthenticated();
      return toSession(current.session);
    },

    // ------------------------------------------------------------ Connexion avec Google (S12)
    async startGoogleSignIn(input) {
      const { redirectTo } = parseInput(startGoogleSignInInputSchema, input);
      // skipBrowserRedirect : on renvoie l'adresse, chaque app l'ouvre à sa façon (page du
      // navigateur sur le site, navigateur intégré sur le téléphone).
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo, skipBrowserRedirect: true },
      });
      if (error) throw fromAuthError(error);
      return { url: data.url };
    },

    async completeGoogleSignIn(input) {
      const { code, accountType } = parseInput(completeGoogleSignInInputSchema, input);
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        throw new ApiError(
          400,
          'La connexion avec Google a échoué. Réessaie.',
          'google_sign_in_failed',
        );
      }
      // Google n'envoie pas nos métadonnées : le type de compte (V2-1a) est donné juste après.
      // Sans effet pour un compte qui existait déjà (son type ne change pas).
      const { error: typeError } = await supabase.rpc('choose_my_account_type', {
        p_account_type: accountType ?? DEFAULT_ACCOUNT_TYPE,
      });
      if (typeError) throw fromDbError(typeError);
      return toSession(data.session);
    },

    // ------------------------------------------------------------ Mon compte
    async getMe() {
      return loadProfile(await currentUserId());
    },

    async updateMe(input) {
      const userId = await currentUserId();
      const { firstName, lastName, phone, city, avatarUrl, notificationPrefs } = parseInput(
        updateMeInputSchema,
        input,
      );
      const before = await loadProfile(userId);
      // Une photo choisie dans le formulaire (data URL) va dans Storage, dossier du compte.
      const avatar = avatarUrl
        ? await storePhoto(supabase, AVATARS_BUCKET, userId, avatarUrl)
        : null;
      const { data, error } = await supabase
        .from('profiles')
        .update({
          first_name: firstName,
          last_name: lastName,
          // Un champ facultatif absent est RETIRÉ du compte (comme le faux serveur).
          phone: phone ?? null,
          city: city ?? null,
          avatar_url: avatar,
          notification_prefs: notificationPrefs,
        })
        .eq('id', userId)
        .select(PROFILE_COLUMNS)
        .maybeSingle<ProfileRow>();
      if (error) throw fromDbError(error);
      if (!data) throw unauthenticated();
      // L'ancienne photo, remplacée ou retirée, est effacée de Storage.
      const oldPath = before.avatarUrl && storagePath(AVATARS_BUCKET, before.avatarUrl);
      if (oldPath && before.avatarUrl !== avatar) {
        await supabase.storage.from(AVATARS_BUCKET).remove([oldPath]);
      }
      return toUser(data);
    },

    async markTutorialSeen() {
      const userId = await currentUserId();
      const { error } = await supabase
        .from('profiles')
        .update({ tutorial_pending: false })
        .eq('id', userId);
      if (error) throw fromDbError(error);
    },

    async dismissGettingStarted() {
      const userId = await currentUserId();
      const { error } = await supabase
        .from('profiles')
        .update({ getting_started_pending: false })
        .eq('id', userId);
      if (error) throw fromDbError(error);
    },

    /*
     * Supprimer son compte (RGPD) : la base anonymise tout d'un coup (delete_my_account),
     * puis on efface ses fichiers (photo de profil, photos du profil prestataire) et la session.
     */
    async deleteMe() {
      const userId = await currentUserId();
      const { data: provider } = await supabase
        .from('provider_profiles')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle<{ id: string }>();
      const { error } = await supabase.rpc('delete_my_account');
      if (error) throw fromDbError(error);
      await emptyFolder(supabase, AVATARS_BUCKET, userId);
      if (provider) await emptyFolder(supabase, PROVIDER_MEDIA_BUCKET, provider.id);
      await supabase.auth.signOut({ scope: 'local' });
    },

    async changePassword(input) {
      const { currentPassword, newPassword } = parseInput(changePasswordInputSchema, input);
      const me = await loadProfile(await currentUserId());
      if (me.authProvider !== 'email') {
        throw new ApiError(
          422,
          'Ce compte se connecte sans mot de passe (Google ou Apple).',
          'no_password',
        );
      }
      // On vérifie le mot de passe actuel en se reconnectant avec (même compte, nouvelle session).
      const check = await supabase.auth.signInWithPassword({
        email: me.email,
        password: currentPassword,
      });
      if (check.error) {
        throw check.error.code === 'invalid_credentials'
          ? new ApiError(400, 'Mot de passe actuel incorrect.', 'wrong_password')
          : fromAuthError(check.error);
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw fromAuthError(error);
    },
  };
}
