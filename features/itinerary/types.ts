export type ItineraryInterest = "culture" | "food" | "nature" | "history" | "family" | "adventure" | "relaxation";
export type ItineraryActivity = { id: string; title: string; description: string; time: string; category: ItineraryInterest | "custom"; durationHours: number };
export type ItineraryDay = { id: string; date: string; title: string; notes: string; activities: ItineraryActivity[] };
export type TripItinerary = { id: string; destination: string; startDate: string; endDate: string; travellers: number; interests: ItineraryInterest[]; days: ItineraryDay[]; updatedAt: string };
export type AffiliateProvider = "travelpayouts" | "viator" | "getyourguide";
export type AffiliateLink = { provider: AffiliateProvider; label: string; href: string; description: string };
