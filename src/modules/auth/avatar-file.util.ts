import { extname } from 'path';

export const AVATAR_MAX_SIZE_IN_BYTES = 5 * 1024 * 1024;
export const AVATAR_ALLOWED_MIME_PATTERN = /^(image\/jpeg|image\/png|image\/webp)$/;

const getAvatarExtensionFromMimeType = (mimeType: string): string => {
  if (mimeType === 'image/jpeg') {
    return '.jpg';
  }

  if (mimeType === 'image/png') {
    return '.png';
  }

  if (mimeType === 'image/webp') {
    return '.webp';
  }

  return '.jpg';
};

export const buildAvatarFileName = (
  user: { id: string; fullName?: string },
  file: { originalname?: string; mimetype?: string },
): string => {
  const currentExtension = extname(file.originalname || '').toLowerCase();
  const safeExtension = currentExtension || getAvatarExtensionFromMimeType(String(file.mimetype || ''));
  const baseName = (user.fullName || user.id || 'avatar')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

  return `avatars/originals/${user.id}/${Date.now()}-${baseName || 'avatar'}${safeExtension}`;
};
