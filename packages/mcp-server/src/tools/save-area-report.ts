import { z } from "zod";
import { randomUUID } from "node:crypto";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { AreaResearchReport } from "../types.js";
import { saveAreaReport } from "../services/data-store.js";

const areaEntrySchema = z.object({
  area: z.string().describe("Area name"),
  postcode: z.string().describe("Representative postcode used for lookup"),
  crimeRating: z
    .enum(["low", "medium", "high"])
    .nullable()
    .describe("Crime rating result, or null if lookup failed"),
  crimesLastMonth: z
    .number()
    .nullable()
    .describe("Total crimes last month, or null if lookup failed"),
  crimesByCategory: z
    .record(z.number())
    .optional()
    .describe("Crime breakdown by category"),
  crimeDataDate: z
    .string()
    .optional()
    .describe("Date of the crime data (YYYY-MM)"),
  commuteKingsCross: z
    .number()
    .nullable()
    .describe("Minutes to King's Cross, or null if unavailable"),
  commuteEuston: z
    .number()
    .nullable()
    .describe("Minutes to Euston, or null if unavailable"),
  commuteLiverpoolStreet: z
    .number()
    .nullable()
    .describe("Minutes to Liverpool Street, or null if unavailable"),
  passedCrimeFilter: z
    .boolean()
    .describe("Whether this area passed the crime screening"),
  passedCommuteFilter: z
    .boolean()
    .describe("Whether this area passed the commute screening"),
  rank: z
    .number()
    .nullable()
    .describe("Final rank (1 = best), or null if eliminated"),
  notes: z.string().optional().describe("Any notes about this area"),
});

const inputShape = {
  criteria: z
    .string()
    .describe(
      "The search criteria used (e.g., 'St Albans, Harrow, max 45min, low crime')",
    ),
  maxCrimeRating: z
    .enum(["low", "medium", "high"])
    .describe("Maximum acceptable crime rating"),
  maxCommuteMinutes: z
    .number()
    .describe("Maximum acceptable commute time in minutes"),
  areas: z
    .array(areaEntrySchema)
    .describe("All researched areas with their results"),
};

export function registerSaveAreaReport(server: McpServer): void {
  server.tool(
    "save_area_report",
    "Save area research results (crime + commute screening) so they can be viewed in the web viewer",
    inputShape,
    async (args) => {
      const report: AreaResearchReport = {
        id: randomUUID(),
        createdAt: new Date().toISOString(),
        criteria: args.criteria,
        maxCrimeRating: args.maxCrimeRating,
        maxCommuteMinutes: args.maxCommuteMinutes,
        areas: args.areas.map((area) => ({
          area: area.area,
          postcode: area.postcode,
          crimeData: area.crimeRating
            ? {
                totalCrimesLastMonth: area.crimesLastMonth ?? 0,
                crimesByCategory: area.crimesByCategory ?? {},
                rating: area.crimeRating,
                dataDate: area.crimeDataDate ?? "unknown",
              }
            : null,
          commuteMinutes: {
            kingsCross: area.commuteKingsCross,
            euston: area.commuteEuston,
            liverpoolStreet: area.commuteLiverpoolStreet,
          },
          passedCrimeFilter: area.passedCrimeFilter,
          passedCommuteFilter: area.passedCommuteFilter,
          rank: area.rank,
          notes: area.notes ?? "",
        })),
      };

      saveAreaReport(report);

      const passed = report.areas.filter(
        (a) => a.passedCrimeFilter && a.passedCommuteFilter,
      );
      const eliminated = report.areas.filter(
        (a) => !a.passedCrimeFilter || !a.passedCommuteFilter,
      );

      return {
        content: [
          {
            type: "text" as const,
            text: `Area research saved: ${report.areas.length} areas researched, ${passed.length} passed all filters, ${eliminated.length} eliminated.\nView results at http://localhost:5173`,
          },
        ],
      };
    },
  );
}
