import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { getCommuteTimes } from "../services/tfl-api.js";

const inputShape = {
  postcode: z.string().describe("UK postcode to check commute times from"),
};

export function registerCommuteTime(server: McpServer): void {
  server.tool(
    "get_commute_time",
    "Get commute times from a UK postcode to King's Cross, Euston, and Liverpool Street",
    inputShape,
    async (args) => {
      const commute = await getCommuteTimes(args.postcode);

      const lines = [
        `Commute times from ${args.postcode} (08:30 departure):`,
        commute.kingsCross
          ? `  King's Cross St Pancras: ${commute.kingsCross} minutes`
          : "  King's Cross St Pancras: N/A",
        commute.euston
          ? `  Euston: ${commute.euston} minutes`
          : "  Euston: N/A",
        commute.liverpoolStreet
          ? `  Liverpool Street: ${commute.liverpoolStreet} minutes`
          : "  Liverpool Street: N/A",
      ];

      return {
        content: [{ type: "text" as const, text: lines.join("\n") }],
      };
    },
  );
}
