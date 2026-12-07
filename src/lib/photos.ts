// Every photo on the site lives in src/assets/photos/<folder>/<nn>.jpg and is
// described in src/data/photos.json (alt text and optional caption).
import type { ImageMetadata } from 'astro';
import meta from '../data/photos.json';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/**/*.{jpg,jpeg,png,webp}', { eager: true });

export interface PhotoItem {
  key: string;
  image: ImageMetadata;
  alt: string;
  caption?: string;
}

export function photo(key: string): PhotoItem {
  const file = files[`../assets/photos/${key}`];
  if (!file) throw new Error(`Photo not found: ${key}`);
  const info = (meta as Record<string, { alt: string; caption?: string }>)[key];
  if (!info) throw new Error(`No alt text in photos.json for: ${key}`);
  return { key, image: file.default, alt: info.alt, caption: info.caption };
}

export const photos = (...keys: string[]) => keys.map(photo);

/** Just the image file, for event posters (their alt text comes from the event title). */
export function rawImage(key: string): ImageMetadata {
  const file = files[`../assets/photos/${key}`];
  if (!file) throw new Error(`Image not found: ${key}`);
  return file.default;
}
