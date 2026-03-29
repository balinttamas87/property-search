import type { Coordinates } from "../types.js";

const BASE_URL = "https://api.postcodes.io/postcodes";

export async function getCoordinates(
  postcode: string,
): Promise<Coordinates | null> {
  const encoded = encodeURIComponent(postcode.trim());

  const response = await fetch(`${BASE_URL}/${encoded}`);

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as {
    result: { latitude: number; longitude: number } | null;
  };

  if (!data.result) return null;

  return {
    lat: data.result.latitude,
    lng: data.result.longitude,
  };
}
