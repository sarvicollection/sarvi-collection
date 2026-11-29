import { resolveImageUrl } from '../api/axiosClient';

export const HERO_IMAGE =
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80';

export const PROMO_BANNER_IMAGE =
  'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1400&q=80';

// Only return real admin-uploaded or URL-configured images; never return hardcoded fallback photos.
export function getFashionImage(_name = '', customUrl = '') {
  if (!customUrl) return '';
  return resolveImageUrl(customUrl);
}
