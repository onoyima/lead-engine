import type { Lead } from "@workspace/db";

const SERVICE_TEMPLATES: Record<string, string[]> = {
  Restaurant: ["Dine in", "Take away", "Catering & events", "Group reservations"],
  Café: ["Specialty coffee", "Pastries & cakes", "Quiet workspace", "Events catering"],
  Bakery: ["Fresh bread daily", "Custom cakes", "Birthday & wedding orders", "Wholesale"],
  "Beauty Salon": ["Hair styling", "Manicure & pedicure", "Skin care", "Bridal packages"],
  "Barber Shop": ["Haircut", "Beard trim", "Hot towel shave", "Kids' cuts"],
  "Auto Repair": ["Engine diagnostics", "Brake service", "AC repair", "Oil change"],
  "Dental Clinic": ["Cleaning & checkup", "Cavity filling", "Teeth whitening", "Emergency care"],
  Pharmacy: ["Prescriptions", "OTC medication", "Health consultations", "Home delivery"],
  Boutique: ["Latest collections", "Personal styling", "Alterations", "Seasonal sales"],
  Gym: ["Strength training", "Cardio classes", "Personal trainers", "Day passes"],
  Plumber: ["Leak detection", "Pipe replacement", "Drain cleaning", "24/7 emergency"],
  Electrician: ["Wiring & repairs", "Lighting installation", "Inverter setup", "Inspection"],
  "Phone Repair": ["Screen replacement", "Battery service", "Water damage", "Same-day pickup"],
  Tailor: ["Custom suits", "Dress alterations", "Fabric selection", "Wedding attire"],
  Photographer: ["Portraits", "Weddings", "Events", "Product photography"],
};

const FALLBACK_SERVICES = [
  "Quality service",
  "Local & trusted",
  "Friendly team",
  "Fair pricing",
];

export function buildDemoSite(lead: Lead) {
  const services =
    (lead.category && SERVICE_TEMPLATES[lead.category]) ?? FALLBACK_SERVICES;
  const cityLine = lead.city
    ? `${lead.city}${lead.country ? ", " + lead.country : ""}`
    : "";
  const tagline = lead.category
    ? `${lead.category} in ${cityLine || "your neighborhood"} that locals trust.`
    : `A trusted local business in ${cityLine || "your area"}.`;
  const heroDescription =
    lead.rating && lead.reviews
      ? `Rated ${lead.rating} stars by ${lead.reviews}+ happy customers — and now finally online.`
      : `Now finally online and ready to serve more customers.`;

  const aboutPieces: string[] = [];
  aboutPieces.push(`${lead.name} has been serving ${cityLine || "the local community"} with care.`);
  if (lead.rating && lead.reviews) {
    aboutPieces.push(
      `With an average rating of ${lead.rating} across more than ${lead.reviews} reviews, customers keep coming back.`,
    );
  }
  if (lead.category) {
    aboutPieces.push(
      `Whether you need ${services[0].toLowerCase()} or ${services[1]?.toLowerCase() ?? "a personal touch"}, we are here to help.`,
    );
  }

  const mapEmbedUrl = lead.address
    ? `https://www.google.com/maps?q=${encodeURIComponent(lead.address)}&output=embed`
    : null;

  const outreachMessage = [
    `Hello, I saw ${lead.name} on Google and noticed your great reviews.`,
    `I noticed you don't have a website yet — that means some customers may not find you online.`,
    `I built a quick demo website for your business. Can I send you the link?`,
  ].join(" ");

  return {
    leadId: lead.id,
    businessName: lead.name,
    tagline,
    heroDescription,
    about: aboutPieces.join(" "),
    services,
    rating: lead.rating ?? null,
    reviews: lead.reviews ?? null,
    phone: lead.phone ?? null,
    address: lead.address ?? null,
    city: lead.city ?? null,
    mapEmbedUrl,
    outreachMessage,
  };
}
