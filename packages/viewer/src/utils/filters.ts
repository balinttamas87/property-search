import type { Property, FilterConfig } from "../types";

const CRIME_RATING_ORDER = { low: 1, medium: 2, high: 3 } as const;

export function filterProperties(
  properties: Property[],
  filters: FilterConfig,
): Property[] {
  return properties.filter((property) => {
    if (filters.minPrice && property.pricePerMonth < filters.minPrice) {
      return false;
    }

    if (filters.maxPrice && property.pricePerMonth > filters.maxPrice) {
      return false;
    }

    if (filters.minBedrooms && property.bedrooms < filters.minBedrooms) {
      return false;
    }

    if (filters.maxBedrooms && property.bedrooms > filters.maxBedrooms) {
      return false;
    }

    if (filters.maxCrimeRating && property.crimeData) {
      const maxOrder = CRIME_RATING_ORDER[filters.maxCrimeRating];
      const propertyOrder = CRIME_RATING_ORDER[property.crimeData.rating];
      if (propertyOrder > maxOrder) return false;
    }

    if (filters.maxCommuteMinutes) {
      const station = filters.commuteStation ?? "kingsCross";
      const commuteTime = property.commuteMinutes[station];
      if (commuteTime && commuteTime > filters.maxCommuteMinutes) return false;
    }

    if (filters.area) {
      const searchArea = filters.area.toLowerCase();
      if (
        !property.area.toLowerCase().includes(searchArea) &&
        !property.postcode.toLowerCase().includes(searchArea) &&
        !property.address.toLowerCase().includes(searchArea)
      ) {
        return false;
      }
    }

    if (filters.propertyType) {
      if (
        property.propertyType.toLowerCase() !==
        filters.propertyType.toLowerCase()
      ) {
        return false;
      }
    }

    if (filters.furnished) {
      if (
        property.furnished.toLowerCase() !== filters.furnished.toLowerCase()
      ) {
        return false;
      }
    }

    if (filters.sessionId) {
      if (property.searchSessionId !== filters.sessionId) return false;
    }

    return true;
  });
}
