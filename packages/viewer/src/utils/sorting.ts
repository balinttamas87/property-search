import type { Property, SortConfig } from "../types";

const CRIME_RATING_ORDER = { low: 1, medium: 2, high: 3 } as const;

function getSortValue(property: Property, field: SortConfig["field"]): number {
  switch (field) {
    case "pricePerMonth":
      return property.pricePerMonth;
    case "bedrooms":
      return property.bedrooms;
    case "area":
      return 0; // handled as string comparison below
    case "crimeRating":
      return property.crimeData
        ? CRIME_RATING_ORDER[property.crimeData.rating]
        : 999;
    case "commuteKingsCross":
      return property.commuteMinutes.kingsCross ?? 999;
    case "commuteEuston":
      return property.commuteMinutes.euston ?? 999;
    case "commuteLiverpoolStreet":
      return property.commuteMinutes.liverpoolStreet ?? 999;
    case "foundAt":
      return new Date(property.foundAt).getTime();
  }
}

export function sortProperties(
  properties: Property[],
  sortConfig: SortConfig,
): Property[] {
  const sorted = [...properties];
  const multiplier = sortConfig.direction === "asc" ? 1 : -1;

  sorted.sort((a, b) => {
    if (sortConfig.field === "area") {
      return multiplier * a.area.localeCompare(b.area);
    }

    const valueA = getSortValue(a, sortConfig.field);
    const valueB = getSortValue(b, sortConfig.field);
    return multiplier * (valueA - valueB);
  });

  return sorted;
}
