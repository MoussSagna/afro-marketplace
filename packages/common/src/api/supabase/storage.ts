import type { SupabaseClient } from '@supabase/supabase-js';
import { ApiError } from '../ApiClient';

/*
 * Les fichiers rangés dans Supabase Storage (photos des prestataires, photos de profil).
 * Les formulaires envoient une photo choisie sous forme de « data URL » : on la dépose dans
 * le dossier de son propriétaire et on garde son adresse publique.
 */

/** La photo choisie dans le formulaire arrive en « data URL » : on la transforme en fichier. */
export function dataUrlToFile(dataUrl: string): {
  bytes: Uint8Array;
  contentType: string;
  ext: string;
} {
  const match = /^data:([^;,]+);base64,(.*)$/s.exec(dataUrl);
  if (!match) throw new ApiError(400, 'Photo illisible.', 'invalid_input');
  const contentType = match[1]!;
  const binary = atob(match[2]!);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const ext = contentType.split('/')[1]?.replace('jpeg', 'jpg') ?? 'bin';
  return { bytes, contentType, ext };
}

/** Dépose la photo dans `bucket/folder/` (si c'est un fichier) et renvoie son adresse publique. */
export async function storePhoto(
  supabase: SupabaseClient,
  bucket: string,
  folder: string,
  url: string,
): Promise<string> {
  if (!url.startsWith('data:')) return url;
  const { bytes, contentType, ext } = dataUrlToFile(url);
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  // Un ArrayBuffer (et non le Uint8Array) : c'est ce que l'envoi accepte aussi sur le téléphone (S11b).
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, bytes.buffer as ArrayBuffer, { contentType });
  if (error) throw new ApiError(400, 'L’envoi de la photo a échoué.', 'upload_failed');
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

/** Le chemin du fichier dans ce dossier de Storage, si la photo y est rangée (sinon null). */
export function storagePath(bucket: string, url: string): string | null {
  const marker = `/storage/v1/object/public/${bucket}/`;
  const at = url.indexOf(marker);
  return at === -1 ? null : decodeURIComponent(url.slice(at + marker.length));
}

/** Efface tous les fichiers d'un dossier (au mieux : une erreur ne bloque rien). */
export async function emptyFolder(
  supabase: SupabaseClient,
  bucket: string,
  folder: string,
): Promise<void> {
  const { data } = await supabase.storage.from(bucket).list(folder, { limit: 1000 });
  const paths = (data ?? []).map((file) => `${folder}/${file.name}`);
  if (paths.length > 0) await supabase.storage.from(bucket).remove(paths);
}
