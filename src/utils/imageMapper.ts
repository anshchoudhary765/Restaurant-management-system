// src/utils/imageMapper.ts

/**
 * Returns the menu item image URL from the database.
 * If no image URL exists in the database, returns null so the caller can display the fallback emoji.
 */
export function getDishImage(name: string, fallbackUrl?: string | null): string | null {
  if (fallbackUrl && (fallbackUrl.startsWith('http://') || fallbackUrl.startsWith('https://') || fallbackUrl.startsWith('/'))) {
    return fallbackUrl;
  }
  return null;
}
