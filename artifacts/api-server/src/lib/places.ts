/**
 * Data Collection Engine.
 *
 * If GOOGLE_PLACES_API_KEY is set, uses the Google Places (Nearby Search +
 * Place Details) API to discover real businesses. Otherwise, generates
 * realistic demo leads so the system is fully usable without an API key.
 */
import { logger } from "./logger";

export type PlaceResult = {
  placeId?: string | null;
  name: string;
  category?: string | null;
  address?: string | null;
  phone?: string | null;
  rating?: number | null;
  reviews?: number | null;
  website?: string | null;
  city?: string | null;
  country?: string | null;
  latitude?: number | null;
  longitude?: number | null;
};

const DEMO_CATEGORIES = [
  "Restaurant",
  "Café",
  "Bakery",
  "Beauty Salon",
  "Barber Shop",
  "Auto Repair",
  "Dental Clinic",
  "Pharmacy",
  "Boutique",
  "Gym",
  "Plumber",
  "Electrician",
  "Phone Repair",
  "Tailor",
  "Photographer",
];

const DEMO_NAME_PARTS_A = [
  "Royal", "Sunrise", "Crown", "Golden", "Iron", "Silver",
  "Smart", "Glow", "Tasty", "Lush", "Heritage", "Urban",
  "Capital", "Mama", "Papa", "Brothers", "Sisters", "Pride",
];
const DEMO_NAME_PARTS_B = [
  "House", "Spot", "Hub", "Studio", "Place", "Corner",
  "Express", "Center", "Touch", "Bites", "Forge", "Lane",
];

function rng(seedString: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seedString.length; i += 1) {
    h ^= seedString.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateDemoLeads(opts: {
  city: string;
  country?: string | null;
  category?: string | null;
  count: number;
}): PlaceResult[] {
  const random = rng(`${opts.city}|${opts.country ?? ""}|${opts.category ?? ""}|${Date.now()}`);
  const leads: PlaceResult[] = [];
  for (let i = 0; i < opts.count; i += 1) {
    const a = DEMO_NAME_PARTS_A[Math.floor(random() * DEMO_NAME_PARTS_A.length)];
    const b = DEMO_NAME_PARTS_B[Math.floor(random() * DEMO_NAME_PARTS_B.length)];
    const cat =
      opts.category ??
      DEMO_CATEGORIES[Math.floor(random() * DEMO_CATEGORIES.length)];
    const rating = Math.round((4.0 + random() * 1.0) * 10) / 10;
    const reviews = Math.floor(50 + random() * 500);
    const hasWebsite = random() < 0.25;
    const socialOnly = !hasWebsite && random() < 0.3;
    const website = hasWebsite
      ? `https://${a.toLowerCase()}-${b.toLowerCase()}.example.com`
      : socialOnly
        ? `https://facebook.com/${a.toLowerCase()}${b.toLowerCase()}`
        : null;
    const phoneSuffix = String(Math.floor(random() * 10_000_000)).padStart(7, "0");
    leads.push({
      placeId: `demo-${opts.city.toLowerCase().replace(/\s+/g, "-")}-${a}-${b}-${i}`,
      name: `${a} ${b}`,
      category: cat,
      address: `${Math.floor(1 + random() * 200)} ${b} Street, ${opts.city}`,
      phone: `+1-555-${phoneSuffix.slice(0, 3)}-${phoneSuffix.slice(3, 7)}`,
      rating,
      reviews,
      website,
      city: opts.city,
      country: opts.country ?? null,
      latitude: null,
      longitude: null,
    });
  }
  return leads;
}

type GooglePlacesNearby = {
  results?: Array<{
    place_id: string;
    name: string;
    rating?: number;
    user_ratings_total?: number;
    vicinity?: string;
    types?: string[];
    geometry?: { location?: { lat: number; lng: number } };
  }>;
  status?: string;
  error_message?: string;
};

type GooglePlaceDetails = {
  result?: {
    place_id?: string;
    name?: string;
    formatted_address?: string;
    formatted_phone_number?: string;
    international_phone_number?: string;
    website?: string;
    rating?: number;
    user_ratings_total?: number;
    types?: string[];
    geometry?: { location?: { lat: number; lng: number } };
  };
  status?: string;
};

async function fetchRealPlaces(opts: {
  apiKey: string;
  city: string;
  country?: string | null;
  category?: string | null;
  count: number;
}): Promise<PlaceResult[]> {
  const query = [opts.category, "in", opts.city, opts.country]
    .filter(Boolean)
    .join(" ");
  const nearbyUrl = new URL(
    "https://maps.googleapis.com/maps/api/place/textsearch/json",
  );
  nearbyUrl.searchParams.set("query", query);
  nearbyUrl.searchParams.set("key", opts.apiKey);

  const nearbyRes = await fetch(nearbyUrl.toString());
  if (!nearbyRes.ok) {
    throw new Error(`Places nearby fetch failed: ${nearbyRes.status}`);
  }
  const nearby = (await nearbyRes.json()) as GooglePlacesNearby;
  if (nearby.status && nearby.status !== "OK" && nearby.status !== "ZERO_RESULTS") {
    throw new Error(
      `Places API error: ${nearby.status} ${nearby.error_message ?? ""}`,
    );
  }

  const results: PlaceResult[] = [];
  const candidates = (nearby.results ?? []).slice(0, opts.count);

  for (const c of candidates) {
    const detailsUrl = new URL(
      "https://maps.googleapis.com/maps/api/place/details/json",
    );
    detailsUrl.searchParams.set("place_id", c.place_id);
    detailsUrl.searchParams.set(
      "fields",
      "place_id,name,formatted_address,formatted_phone_number,international_phone_number,website,rating,user_ratings_total,types,geometry",
    );
    detailsUrl.searchParams.set("key", opts.apiKey);

    try {
      const detailsRes = await fetch(detailsUrl.toString());
      if (!detailsRes.ok) continue;
      const details = (await detailsRes.json()) as GooglePlaceDetails;
      const r = details.result;
      if (!r) continue;
      results.push({
        placeId: r.place_id ?? c.place_id,
        name: r.name ?? c.name,
        category: r.types?.[0] ?? opts.category ?? null,
        address: r.formatted_address ?? c.vicinity ?? null,
        phone: r.international_phone_number ?? r.formatted_phone_number ?? null,
        rating: r.rating ?? c.rating ?? null,
        reviews: r.user_ratings_total ?? c.user_ratings_total ?? null,
        website: r.website ?? null,
        city: opts.city,
        country: opts.country ?? null,
        latitude: r.geometry?.location?.lat ?? c.geometry?.location?.lat ?? null,
        longitude: r.geometry?.location?.lng ?? c.geometry?.location?.lng ?? null,
      });
    } catch (err) {
      logger.warn({ err, placeId: c.place_id }, "place details failed");
    }
  }
  return results;
}

export async function discoverPlaces(opts: {
  city: string;
  country?: string | null;
  category?: string | null;
  count: number;
}): Promise<{ places: PlaceResult[]; source: "google" | "demo" }> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (apiKey) {
    try {
      const places = await fetchRealPlaces({ ...opts, apiKey });
      return { places, source: "google" };
    } catch (err) {
      logger.error({ err }, "Google Places call failed; falling back to demo data");
    }
  }
  return { places: generateDemoLeads(opts), source: "demo" };
}
