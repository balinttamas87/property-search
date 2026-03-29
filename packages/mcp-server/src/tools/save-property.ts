import { z } from "zod";
import { randomUUID } from "node:crypto";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { Property } from "../types.js";
import {
  loadStore,
  saveStore,
  ensureSession,
  isDuplicate,
} from "../services/data-store.js";
import { getCoordinates } from "../services/postcodes-api.js";
import { getCrimeData } from "../services/police-api.js";
import { getCommuteTimes } from "../services/tfl-api.js";

const inputShape = {
  title: z.string().describe("Property listing title"),
  address: z.string().describe("Full property address"),
  postcode: z.string().describe("UK postcode"),
  area: z.string().describe("Area or neighbourhood name"),
  pricePerMonth: z.number().describe("Monthly rent in GBP"),
  bedrooms: z.number().describe("Number of bedrooms"),
  bathrooms: z.number().describe("Number of bathrooms"),
  propertyType: z.string().describe("Type: flat, house, studio, etc."),
  furnished: z
    .string()
    .describe("Furnished status: furnished, unfurnished, part-furnished"),
  description: z.string().describe("Property description"),
  imageUrls: z.array(z.string()).optional().describe("Image URLs"),
  listings: z
    .array(
      z.object({
        source: z
          .string()
          .describe("Source: Rightmove, Zoopla, OpenRent, etc."),
        url: z.string().describe("Listing URL"),
        agentName: z.string().describe("Letting agent name"),
      }),
    )
    .describe("Listing sources with URLs"),
  notes: z.string().optional().describe("Additional notes"),
  searchCriteria: z
    .string()
    .optional()
    .describe("Search criteria (used to label the session)"),
};

export function registerSaveProperty(server: McpServer): void {
  server.tool(
    "save_property",
    "Save a rental property with auto-enrichment (crime data + commute times)",
    inputShape,
    async (args) => {
      const store = loadStore();
      const session = ensureSession(
        store,
        args.searchCriteria ?? "Manual search",
      );

      const property: Property = {
        id: randomUUID(),
        title: args.title,
        address: args.address,
        postcode: args.postcode,
        area: args.area,
        pricePerMonth: args.pricePerMonth,
        bedrooms: args.bedrooms,
        bathrooms: args.bathrooms,
        propertyType: args.propertyType,
        furnished: args.furnished,
        description: args.description,
        imageUrls: args.imageUrls ?? [],
        listings: args.listings,
        crimeData: null,
        commuteMinutes: {
          kingsCross: null,
          euston: null,
          liverpoolStreet: null,
        },
        searchSessionId: session.id,
        foundAt: new Date().toISOString(),
        notes: args.notes ?? "",
      };

      if (isDuplicate(session, property)) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Skipped duplicate: "${property.title}" at ${property.address}`,
            },
          ],
        };
      }

      // Enrich with crime data
      const coordinates = await getCoordinates(args.postcode);
      if (coordinates) {
        property.crimeData = await getCrimeData(
          coordinates.lat,
          coordinates.lng,
        );
      }

      // Enrich with commute times
      property.commuteMinutes = await getCommuteTimes(args.postcode);

      session.properties.push(property);
      saveStore(store);

      const crimeInfo = property.crimeData
        ? `Crime: ${property.crimeData.rating} (${property.crimeData.totalCrimesLastMonth}/month)`
        : "Crime: N/A";

      const commuteInfo = [
        property.commuteMinutes.kingsCross
          ? `KX: ${property.commuteMinutes.kingsCross}min`
          : null,
        property.commuteMinutes.euston
          ? `Euston: ${property.commuteMinutes.euston}min`
          : null,
        property.commuteMinutes.liverpoolStreet
          ? `Liverpool St: ${property.commuteMinutes.liverpoolStreet}min`
          : null,
      ]
        .filter(Boolean)
        .join(", ");

      return {
        content: [
          {
            type: "text" as const,
            text: `Saved: "${property.title}" - £${property.pricePerMonth}/month, ${property.bedrooms} bed, ${property.area}\n${crimeInfo}\nCommute: ${commuteInfo || "N/A"}\nSession: ${session.id} (${session.properties.length} properties total)`,
          },
        ],
      };
    },
  );
}
