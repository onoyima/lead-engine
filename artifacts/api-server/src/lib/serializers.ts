import type { Lead, Message, Followup } from "@workspace/db";

export function serializeLead(lead: Lead) {
  return {
    id: lead.id,
    name: lead.name,
    category: lead.category,
    address: lead.address,
    phone: lead.phone,
    rating: lead.rating,
    reviews: lead.reviews,
    website: lead.website,
    city: lead.city,
    country: lead.country,
    latitude: lead.latitude,
    longitude: lead.longitude,
    score: lead.score,
    stage: lead.stage,
    status: lead.status,
    notes: lead.notes,
    contacted: lead.contacted,
    lastContactedAt: lead.lastContactedAt
      ? lead.lastContactedAt.toISOString()
      : null,
    createdAt: lead.createdAt.toISOString(),
    updatedAt: lead.updatedAt.toISOString(),
  };
}

export function serializeMessage(message: Message) {
  return {
    id: message.id,
    leadId: message.leadId,
    message: message.message,
    direction: message.direction,
    channel: message.channel,
    sentAt: message.sentAt.toISOString(),
  };
}

export function serializeFollowup(followup: Followup) {
  return {
    id: followup.id,
    leadId: followup.leadId,
    scheduledAt: followup.scheduledAt.toISOString(),
    message: followup.message,
    sent: followup.sent,
    sentAt: followup.sentAt ? followup.sentAt.toISOString() : null,
  };
}
