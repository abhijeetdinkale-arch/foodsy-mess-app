import {
  CampusShop,
  SAMPLE_CAMPUS_SHOPS,
  ShopMenuItem,
  ShopSearchHit,
} from '../data/campusShops';
import { getSupabase } from '../lib/supabase';

const SHOPS_REMOTE_URL = import.meta.env.VITE_SHOPS_URL || '';
const SHOPS_CACHE_KEY = 'foodsy_cached_shops';

export function getCachedShops(): CampusShop[] {
  try {
    const raw = localStorage.getItem(SHOPS_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CampusShop[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore invalid cache and fall back to sample shops
  }
  return SAMPLE_CAMPUS_SHOPS;
}

export async function fetchRemoteShops(): Promise<CampusShop[]> {
  // 1. Prefer live Supabase shops + menu_items if configured
  const client = await getSupabase();
  if (client) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    try {
      const { data, error } = await client
        .from('shops')
        .select(
          'id, name, location, timings, tagline, cuisines, hero_image, upi_id, open_min, close_min, offer_text, is_featured, menu_items(id, name, price_inr, category, description, tags, sponsored_keywords, is_available)'
        )
        .eq('is_accepting_bookings', true)
        .abortSignal(controller.signal);

      if (!error && Array.isArray(data) && data.length > 0) {
        const mapped: CampusShop[] = data.map((row: Record<string, unknown>) => {
          const items = Array.isArray(row.menu_items)
            ? (row.menu_items as Record<string, unknown>[])
            : [];
          const menu: ShopMenuItem[] = items
            .filter((it) => it.is_available !== false)
            .map((it) => ({
              id: String(it.id),
              name: String(it.name),
              priceInr: Number(it.price_inr || 0),
              category:
                it.category === 'snacks' || it.category === 'beverages'
                  ? it.category
                  : 'meals',
              description: it.description ? String(it.description) : undefined,
              tags: Array.isArray(it.tags) ? it.tags.map(String) : [],
              sponsoredKeywords: Array.isArray(it.sponsored_keywords)
                ? it.sponsored_keywords.map(String)
                : undefined,
            }));

          return {
            id: String(row.id),
            name: String(row.name),
            location: String(row.location),
            timings: String(row.timings),
            tagline: String(row.tagline || ''),
            cuisines: String(row.cuisines || ''),
            heroImage: String(row.hero_image || '/dishes/biryani.webp'),
            upiId: row.upi_id ? String(row.upi_id) : undefined,
            openMin: Number(row.open_min ?? 540),
            closeMin: Number(row.close_min ?? 1350),
            offerText: row.offer_text ? String(row.offer_text) : undefined,
            isFeaturedListing: Boolean(row.is_featured),
            menu,
          };
        });

        try {
          localStorage.setItem(SHOPS_CACHE_KEY, JSON.stringify(mapped));
        } catch {
          // Ignore storage quota errors
        }
        return mapped;
      }
    } catch {
      // Fall back cleanly when offline
    } finally {
      clearTimeout(timeoutId);
    }
  }

  // 2. Fallback to static JSON URL if set
  if (!SHOPS_REMOTE_URL) {
    return getCachedShops();
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(SHOPS_REMOTE_URL, {
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      return getCachedShops();
    }

    const data = (await res.json()) as CampusShop[];
    if (Array.isArray(data) && data.length > 0) {
      localStorage.setItem(SHOPS_CACHE_KEY, JSON.stringify(data));
      return data;
    }
  } catch {
    // Offline or network error: gracefully use cached shops
  }

  return getCachedShops();
}

export function searchCampusShops(
  shops: CampusShop[],
  query: string
): { sponsoredHits: ShopSearchHit[]; organicHits: ShopSearchHit[] } {
  const q = query.trim().toLowerCase();
  if (!q) {
    return { sponsoredHits: [], organicHits: [] };
  }

  const sponsoredHits: ShopSearchHit[] = [];
  const organicHits: ShopSearchHit[] = [];

  for (const shop of shops) {
    for (const item of shop.menu) {
      const matchesQuery =
        item.name.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q)) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        shop.name.toLowerCase().includes(q);

      if (!matchesQuery) continue;

      const isSponsored =
        Array.isArray(item.sponsoredKeywords) &&
        item.sponsoredKeywords.some(
          (kw) => kw.toLowerCase().includes(q) || q.includes(kw.toLowerCase())
        );

      if (isSponsored) {
        sponsoredHits.push({ shop, item, isSponsored: true });
      } else {
        organicHits.push({ shop, item, isSponsored: false });
      }
    }
  }

  organicHits.sort((a, b) => {
    const aFeat = a.shop.isFeaturedListing ? 1 : 0;
    const bFeat = b.shop.isFeaturedListing ? 1 : 0;
    return bFeat - aFeat;
  });

  return { sponsoredHits, organicHits };
}
