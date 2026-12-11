import { describe, expect, it } from 'vitest';
import { DEMO_PASSWORD } from '../../schemas';
import { ApiError, type ApiClient } from '../ApiClient';
import { freshEmail, type ContractHarness } from './harness';

const AISSATOU_EMAIL = 'aissatou.ndiaye@example.com';
const NEW_PASSWORD = 'Nouveau2026';

async function errorOf(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
}

/**
 * Comptes et connexion (S2). Les scénarios qui MODIFIENT un compte créent le leur
 * (inscription + code) : la base Supabase locale n'est pas remise à zéro entre deux tests.
 */
export function accountsContract(h: ContractHarness) {
  /** Inscrit un nouveau compte et renvoie le client connecté. */
  async function signUpNewUser(firstName = 'Fatou'): Promise<{ api: ApiClient; email: string }> {
    const api = h.newClient();
    const email = freshEmail();
    await api.signUp({
      firstName,
      lastName: 'Test',
      email,
      password: DEMO_PASSWORD,
      acceptTerms: true,
    });
    const session = await api.verifyOtp({
      email,
      code: await h.lastCode(email),
      purpose: 'sign-up',
    });
    expect(session?.user.email).toBe(email);
    return { api, email };
  }

  describe('connexion de démo', () => {
    it('liste les 4 comptes de démo, chacun avec son type de compte', async () => {
      const accounts = await h.newClient().listDemoAccounts();
      expect(accounts.map((a) => [a.label, a.accountType, a.isAdmin])).toEqual([
        ['Aïssatou, cliente', 'client', false],
        ['Saveurs de Dakar, prestataire', 'provider', false],
        ['Admin', 'client', true],
        ['Khadija, nouvelle prestataire', 'provider', false],
      ]);
      expect(accounts[0]!.userId).toBe(h.id('user-aissatou'));
    });

    it('ouvre une session, et getMe renvoie le compte', async () => {
      const api = h.newClient();
      const session = await api.signInAsDemo(h.id('user-aissatou'));
      expect(session.user.firstName).toBe('Aïssatou');
      expect(session.token).not.toBe('');
      await expect(api.getMe()).resolves.toMatchObject({
        id: h.id('user-aissatou'),
        email: AISSATOU_EMAIL,
        accountType: 'client',
        isAdmin: false,
      });
    });

    it('refuse un compte inconnu', async () => {
      const error = await errorOf(h.newClient().signInAsDemo(h.unknownUserId()));
      expect(error).toMatchObject({ status: 404, code: 'unknown_account' });
    });
  });

  describe('session', () => {
    it('getMe sans session : 401', async () => {
      const error = await errorOf(h.newClient().getMe());
      expect(error).toMatchObject({ status: 401, code: 'unauthenticated' });
    });

    it('se déconnecter réussit', async () => {
      const api = h.newClient();
      await api.signInAsDemo(h.id('user-aissatou'));
      await expect(api.signOut()).resolves.toBeUndefined();
    });
  });

  describe('inscription par email', () => {
    it('inscription → code reçu → compte créé et session ouverte', async () => {
      const { api, email } = await signUpNewUser('Fatou');
      await expect(api.getMe()).resolves.toMatchObject({
        email,
        firstName: 'Fatou',
        lastName: 'Test',
        accountType: 'client',
        isAdmin: false,
        authProvider: 'email',
        status: 'active',
      });
    });

    it('V2-1a : « Je suis prestataire » crée un compte prestataire', async () => {
      const api = h.newClient();
      const email = freshEmail();
      await api.signUp({
        firstName: 'Khadija',
        lastName: 'Diop',
        email,
        password: DEMO_PASSWORD,
        acceptTerms: true,
        accountType: 'provider',
      });
      const session = await api.verifyOtp({
        email,
        code: await h.lastCode(email),
        purpose: 'sign-up',
      });
      expect(session?.user).toMatchObject({ accountType: 'provider', isAdmin: false });
    });

    it('refuse un code faux', async () => {
      const api = h.newClient();
      const email = freshEmail();
      await api.signUp({
        firstName: 'Fatou',
        lastName: 'Test',
        email,
        password: DEMO_PASSWORD,
        acceptTerms: true,
      });
      const code = await h.lastCode(email);
      const wrong = code === '000000' ? '111111' : '000000';
      const error = await errorOf(api.verifyOtp({ email, code: wrong, purpose: 'sign-up' }));
      expect(error).toMatchObject({ status: 400, code: 'invalid_code' });
    });

    it('refuse un email déjà utilisé', async () => {
      const error = await errorOf(
        h.newClient().signUp({
          firstName: 'Aïssatou',
          lastName: 'Diop',
          email: AISSATOU_EMAIL,
          password: DEMO_PASSWORD,
          acceptTerms: true,
        }),
      );
      expect(error).toMatchObject({ status: 409, code: 'email_taken' });
    });

    it('refuse une inscription invalide (mot de passe trop faible)', async () => {
      const error = await errorOf(
        h.newClient().signUp({
          firstName: 'Fatou',
          lastName: 'Diop',
          email: freshEmail(),
          password: 'faible',
          acceptTerms: true,
        }),
      );
      expect(error).toMatchObject({ status: 400, code: 'invalid_input' });
    });

    it('renvoie le code sans erreur', async () => {
      const api = h.newClient();
      const email = freshEmail();
      await api.signUp({
        firstName: 'Fatou',
        lastName: 'Test',
        email,
        password: DEMO_PASSWORD,
        acceptTerms: true,
      });
      await h.beforeResend();
      await expect(api.resendOtp({ email, purpose: 'sign-up' })).resolves.toBeUndefined();
    });
  });

  describe('connexion par email', () => {
    it('connecte un compte de démo avec le mot de passe de démo', async () => {
      const session = await h
        .newClient()
        .signIn({ email: AISSATOU_EMAIL, password: DEMO_PASSWORD });
      expect(session.user.id).toBe(h.id('user-aissatou'));
    });

    it('« Email ou mot de passe incorrect » sans dire lequel des deux', async () => {
      const wrongPassword = await errorOf(
        h.newClient().signIn({ email: AISSATOU_EMAIL, password: 'Mauvais2026' }),
      );
      const unknownEmail = await errorOf(
        h.newClient().signIn({ email: freshEmail(), password: DEMO_PASSWORD }),
      );
      for (const error of [wrongPassword, unknownEmail]) {
        expect(error).toMatchObject({ status: 401, code: 'invalid_credentials' });
      }
    });
  });

  describe('mot de passe oublié', () => {
    it('même réponse que le compte existe ou non', async () => {
      const api = h.newClient();
      await expect(api.forgotPassword({ email: freshEmail() })).resolves.toBeUndefined();
      await expect(api.forgotPassword({ email: freshEmail() })).resolves.toBeUndefined();
    });

    it('code → nouveau mot de passe → connecté, et le nouveau mot de passe marche', async () => {
      const { email } = await signUpNewUser();
      const api = h.newClient();
      await h.beforeResend();
      await api.forgotPassword({ email });
      const code = await h.lastCode(email);
      await expect(api.verifyOtp({ email, code, purpose: 'reset-password' })).resolves.toBeNull();
      const session = await api.resetPassword({ email, code, password: NEW_PASSWORD });
      expect(session.user.email).toBe(email);

      const again = await h.newClient().signIn({ email, password: NEW_PASSWORD });
      expect(again.user.email).toBe(email);
    });

    it('refuse un nouveau mot de passe avec un code faux', async () => {
      const { email } = await signUpNewUser();
      const api = h.newClient();
      await h.beforeResend();
      await api.forgotPassword({ email });
      const code = await h.lastCode(email);
      const wrong = code === '000000' ? '111111' : '000000';
      const error = await errorOf(
        api.resetPassword({ email, code: wrong, password: NEW_PASSWORD }),
      );
      expect(error).toMatchObject({ status: 400, code: 'invalid_code' });
    });
  });

  describe('Mon compte', () => {
    it('modifie le nom, le téléphone et les préférences ; refuse un téléphone invalide', async () => {
      const { api } = await signUpNewUser();
      const me = await api.getMe();
      const updated = await api.updateMe({
        firstName: 'Aïssa',
        lastName: 'Diallo',
        phone: '06 12 34 56 78',
        notificationPrefs: {
          ...me.notificationPrefs,
          marketing: { email: true, push: false, sms: false },
        },
      });
      expect(updated).toMatchObject({
        firstName: 'Aïssa',
        lastName: 'Diallo',
        phone: '06 12 34 56 78',
      });
      expect(updated.notificationPrefs.marketing.email).toBe(true);
      await expect(api.getMe()).resolves.toMatchObject({ firstName: 'Aïssa' });

      const invalid = await errorOf(api.updateMe({ ...updated, phone: '123' }));
      expect(invalid).toMatchObject({ status: 400, code: 'invalid_input' });
    });

    it('enregistre la ville et la photo, et les retire quand elles sont absentes', async () => {
      const { api } = await signUpNewUser();
      const me = await api.getMe();
      const base = {
        firstName: me.firstName,
        lastName: 'Diallo',
        notificationPrefs: me.notificationPrefs,
      };
      const withCity = await api.updateMe({
        ...base,
        city: 'Montreuil',
        avatarUrl: 'https://example.com/photo.jpg',
      });
      expect(withCity).toMatchObject({
        city: 'Montreuil',
        avatarUrl: 'https://example.com/photo.jpg',
      });
      const without = await api.updateMe(base);
      expect(without.city).toBeUndefined();
      expect(without.avatarUrl).toBeUndefined();
    });

    it('change le mot de passe après avoir vérifié l’actuel', async () => {
      const { api, email } = await signUpNewUser();
      const wrong = await errorOf(
        api.changePassword({ currentPassword: 'Mauvais2026', newPassword: NEW_PASSWORD }),
      );
      expect(wrong).toMatchObject({ status: 400, code: 'wrong_password' });

      await api.changePassword({ currentPassword: DEMO_PASSWORD, newPassword: NEW_PASSWORD });
      const session = await h.newClient().signIn({ email, password: NEW_PASSWORD });
      expect(session.user.email).toBe(email);
    });

    it('refuse de changer le mot de passe sans session', async () => {
      const error = await errorOf(
        h.newClient().changePassword({ currentPassword: DEMO_PASSWORD, newPassword: NEW_PASSWORD }),
      );
      expect(error).toMatchObject({ status: 401, code: 'unauthenticated' });
    });
  });
}
