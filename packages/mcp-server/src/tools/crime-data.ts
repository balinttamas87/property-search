import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { getCoordinates } from "../services/postcodes-api.js";
import { getCrimeData } from "../services/police-api.js";

const inputShape = {
  postcode: z.string().describe("UK postcode to check crime data for"),
};

export function registerCrimeData(server: McpServer): void {
  server.tool(
    "get_crime_data",
    "Get crime statistics for a UK postcode area",
    inputShape,
    async (args) => {
      const coordinates = await getCoordinates(args.postcode);

      if (!coordinates) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Could not find coordinates for postcode: ${args.postcode}`,
            },
          ],
        };
      }

      const crimeData = await getCrimeData(coordinates.lat, coordinates.lng);

      if (!crimeData) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Could not fetch crime data for ${args.postcode} (API may be unavailable)`,
            },
          ],
        };
      }

      const breakdown = Object.entries(crimeData.crimesByCategory)
        .sort(([, a], [, b]) => b - a)
        .map(([category, count]) => `  ${category}: ${count}`)
        .join("\n");

      return {
        content: [
          {
            type: "text" as const,
            text: `Crime data for ${args.postcode} (${crimeData.dataDate}):\nRating: ${crimeData.rating.toUpperCase()}\nTotal crimes last month: ${crimeData.totalCrimesLastMonth}\n\nBreakdown:\n${breakdown}`,
          },
        ],
      };
    },
  );
}
