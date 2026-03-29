export interface PropertyListing {
  source: string;
  url: string;
  agentName: string;
}

export interface CrimeData {
  totalCrimesLastMonth: number;
  crimesByCategory: Record<string, number>;
  rating: "low" | "medium" | "high";
  dataDate: string;
}

export interface CommuteMinutes {
  kingsCross: number | null;
  euston: number | null;
  liverpoolStreet: number | null;
}

export interface Property {
  id: string;
  title: string;
  address: string;
  postcode: string;
  area: string;
  pricePerMonth: number;
  bedrooms: number;
  bathrooms: number;
  propertyType: string;
  furnished: string;
  description: string;
  imageUrls: string[];
  listings: PropertyListing[];
  crimeData: CrimeData | null;
  commuteMinutes: CommuteMinutes;
  searchSessionId: string;
  foundAt: string;
  notes: string;
}

export interface SearchSession {
  id: string;
  createdAt: string;
  criteria: string;
  properties: Property[];
}

export interface DataStore {
  sessions: SearchSession[];
  currentSessionId: string | null;
}

export interface FilterConfig {
  minPrice?: number;
  maxPrice?: number;
  minBedrooms?: number;
  maxBedrooms?: number;
  maxCrimeRating?: "low" | "medium" | "high";
  maxCommuteMinutes?: number;
  commuteStation?: "kingsCross" | "euston" | "liverpoolStreet";
  area?: string;
  propertyType?: string;
  furnished?: string;
  sessionId?: string;
}

export type SortField =
  | "pricePerMonth"
  | "bedrooms"
  | "area"
  | "crimeRating"
  | "commuteKingsCross"
  | "commuteEuston"
  | "commuteLiverpoolStreet"
  | "foundAt";

export interface SortConfig {
  field: SortField;
  direction: "asc" | "desc";
}

export interface AreaResearchEntry {
  area: string;
  postcode: string;
  crimeData: CrimeData | null;
  commuteMinutes: CommuteMinutes;
  passedCrimeFilter: boolean;
  passedCommuteFilter: boolean;
  rank: number | null;
  notes: string;
}

export interface AreaResearchReport {
  id: string;
  createdAt: string;
  criteria: string;
  maxCrimeRating: "low" | "medium" | "high";
  maxCommuteMinutes: number;
  areas: AreaResearchEntry[];
}
