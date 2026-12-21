import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';

const RAW_PROJECT_ID = import.meta.env.VITE_SANITY_PROJECT_ID || 't0f425f1';
const RAW_DATASET = import.meta.env.VITE_SANITY_DATASET || 'production';
const apiVersion = import.meta.env.VITE_SANITY_API_VERSION || '2025-01-01';

const projectId = /^[a-z0-9-]+$/.test(RAW_PROJECT_ID) ? RAW_PROJECT_ID : 't0f425f1';
const dataset = /^[a-z0-9_-]+$/.test(RAW_DATASET) ? RAW_DATASET : 'production';

/**
 * Read-only public Sanity client for the browser.
 * Never configure a write or private token here—client bundles are public.
 */
export const sanityClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  perspective: 'published',
});

const builder = imageUrlBuilder(sanityClient);

export function urlFor(source) {
  return builder.image(source);
}

/**
 * Validates external URLs so only http/https links can be rendered in anchors.
 */
export function sanitizeExternalUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Strictly validates Sanity CDN media URLs (HTTPS + cdn.sanity.io only).
 */
export function sanitizeSanityAssetUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'https:' && parsed.hostname === 'cdn.sanity.io') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const PROJECTS_QUERY = `*[_type == "project"] | order(order asc, _createdAt desc) {
  _id,
  title,
  "slug": slug.current,
  subtitle,
  category,
  description,
  mediaType,
  image {
    ...,
    "alt": coalesce(alt, ^.title),
    "extension": asset->extension,
    "url": asset->url
  },
  "videoUrl": video.asset->url,
  liveUrl,
  sourceUrl
}`;

/**
 * Validates optional hex color strings (#RGB or #RRGGBB) before using in styles.
 */
export function sanitizeHexColor(color) {
  if (!color || typeof color !== 'string') return null;
  const trimmed = color.trim();
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed) ? trimmed : null;
}

export const TECH_STACK_QUERY = `*[_type == "techStackCategory"] | order(order asc, _createdAt asc) {
  _id,
  title,
  items[] {
    _key,
    name,
    brandColor,
    "iconUrl": icon.asset->url,
    "iconExtension": icon.asset->extension
  }
}`;

export const RESUME_QUERY = `*[_type == "resume"][0] {
  label,
  externalUrl,
  updatedAt,
  "fileUrl": file.asset->url,
  "originalFilename": file.asset->originalFilename
}`;
