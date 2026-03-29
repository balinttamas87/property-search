import type { CommuteMinutes } from "../types.js";

const BASE_URL = "https://api.tfl.gov.uk/Journey/JourneyResults";

const STATIONS: Record<keyof CommuteMinutes, string> = {
  kingsCross: "Kings Cross St Pancras",
  euston: "Euston",
  liverpoolStreet: "Liverpool Street",
};

interface TflJourneyResponse {
  journeys?: Array<{ duration: number }>;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getCommuteTime(
  fromPostcode: string,
  toStation: string,
): Promise<number | null> {
  const from = encodeURIComponent(fromPostcode.trim());
  const to = encodeURIComponent(toStation);

  const params = new URLSearchParams({
    time: "0830",
    timeIs: "Departing",
    journeyPreference: "LeastTime",
  });

  const appKey = process.env.TFL_APP_KEY;
  if (appKey) {
    params.set("app_key", appKey);
  }

  const url = `${BASE_URL}/${from}/to/${to}?${params}`;

  const response = await fetch(url);

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as TflJourneyResponse;

  if (!data.journeys?.length) {
    return null;
  }

  return Math.min(...data.journeys.map((j) => j.duration));
}

export async function getCommuteTimes(
  postcode: string,
): Promise<CommuteMinutes> {
  const kingsCross = await getCommuteTime(postcode, STATIONS.kingsCross);
  await delay(200);

  const euston = await getCommuteTime(postcode, STATIONS.euston);
  await delay(200);

  const liverpoolStreet = await getCommuteTime(
    postcode,
    STATIONS.liverpoolStreet,
  );

  return { kingsCross, euston, liverpoolStreet };
}
