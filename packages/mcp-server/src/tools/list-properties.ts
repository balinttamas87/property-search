import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { loadStore, getCurrentSession } from "../services/data-store.js";

const inputShape = {
  sessionId: z
    .string()
    .optional()
    .describe("Session ID to list (defaults to current session)"),
};

export function registerListProperties(server: McpServer): void {
  server.tool(
    "list_properties",
    "List all saved properties in the current or specified search session",
    inputShape,
    async (args) => {
      const store = loadStore();

      let session;
      if (args.sessionId) {
        session = store.sessions.find((s) => s.id === args.sessionId);
      } else {
        session = getCurrentSession(store);
      }

      if (!session) {
        return {
          content: [
            {
              type: "text" as const,
              text: "No active search session. Save a property to start one.",
            },
          ],
        };
      }

      if (session.properties.length === 0) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Session "${session.criteria}" has no properties yet.`,
            },
          ],
        };
      }

      const header = `Session: ${session.criteria} (${session.properties.length} properties)\n${"─".repeat(80)}`;

      const rows = session.properties.map((property, index) => {
        const crime = property.crimeData
          ? property.crimeData.rating.toUpperCase()
          : "N/A";

        const bestCommute = Math.min(
          ...[
            property.commuteMinutes.kingsCross,
            property.commuteMinutes.euston,
            property.commuteMinutes.liverpoolStreet,
          ].filter((v): v is number => v !== null),
        );

        const commuteStr = isFinite(bestCommute) ? `${bestCommute}min` : "N/A";

        const sources = property.listings.map((l) => l.source).join(", ");

        return `${index + 1}. ${property.title}\n   £${property.pricePerMonth}/mo | ${property.bedrooms} bed | ${property.area} | Crime: ${crime} | Best commute: ${commuteStr}\n   Sources: ${sources}`;
      });

      return {
        content: [
          {
            type: "text" as const,
            text: `${header}\n\n${rows.join("\n\n")}`,
          },
        ],
      };
    },
  );
}
