import type { CrimeData } from "../types.js";

const BASE_URL = "https://data.police.uk/api";

interface PoliceCrime {
  category: string;
  location: {
    latitude: string;
    longitude: string;
    street: { name: string };
  };
  month: string;
}

function calculateRating(totalCrimes: number): CrimeData["rating"] {
  if (totalCrimes < 50) return "low";
  if (totalCrimes < 150) return "medium";
  return "high";
}

export async function getCrimeData(
  lat: number,
  lng: number,
): Promise<CrimeData | null> {
  const url = `${BASE_URL}/crimes-street/all-crime?lat=${lat}&lng=${lng}`;

  const response = await fetch(url);

  if (!response.ok) {
    return null;
  }

  const crimes = (await response.json()) as PoliceCrime[];

  const crimesByCategory: Record<string, number> = {};
  for (const crime of crimes) {
    const category = crime.category;
    crimesByCategory[category] = (crimesByCategory[category] ?? 0) + 1;
  }

  const totalCrimesLastMonth = crimes.length;
  const dataDate = crimes[0]?.month ?? "unknown";

  return {
    totalCrimesLastMonth,
    crimesByCategory,
    rating: calculateRating(totalCrimesLastMonth),
    dataDate,
  };
}
