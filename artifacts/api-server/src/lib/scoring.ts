/**
 * Lead scoring engine.
 *
 * Formula (from blueprint):
 *   score = (rating * log10(reviews)) + (no_website ? 10 : 0) + (has_phone ? 5 : 0)
 */
export function computeLeadScore(input: {
  rating?: number | null;
  reviews?: number | null;
  website?: string | null;
  phone?: string | null;
}): number {
  const rating = typeof input.rating === "number" ? input.rating : 0;
  const reviews = typeof input.reviews === "number" ? input.reviews : 0;
  const reviewsLog = reviews > 0 ? Math.log10(reviews + 1) : 0;
  const noWebsite = !input.website || input.website.trim() === "" ? 10 : 0;
  const hasPhone = input.phone && input.phone.trim() !== "" ? 5 : 0;
  const score = rating * reviewsLog + noWebsite + hasPhone;
  return Math.round(score * 100) / 100;
}

/**
 * Filter engine — blueprint criteria for "qualified" leads.
 *   rating >= 4.3, reviews >= 50, no website, has phone.
 */
export function isQualifiedLead(lead: {
  rating?: number | null;
  reviews?: number | null;
  website?: string | null;
  phone?: string | null;
}): boolean {
  if (!lead.rating || lead.rating < 4.3) return false;
  if (!lead.reviews || lead.reviews < 50) return false;
  if (lead.website && lead.website.trim() !== "") return false;
  if (!lead.phone || lead.phone.trim() === "") return false;
  return true;
}

/**
 * Verification layer — flags businesses that are likely "social-only"
 * (a website that only points to facebook/instagram counts as no real site).
 */
export function hasRealWebsite(website?: string | null): boolean {
  if (!website) return false;
  const w = website.toLowerCase();
  const socialOnly = [
    "facebook.com",
    "instagram.com",
    "linkedin.com",
    "twitter.com",
    "x.com",
    "tiktok.com",
    "wa.me",
    "youtube.com",
  ];
  return !socialOnly.some((s) => w.includes(s));
}
