import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { loadStore, saveStore } from "../services/data-store.js";

const inputShape = {
  deleteAll: z
    .boolean()
    .optional()
    .describe(
      "If true, deletes all sessions. Otherwise just ends the current session.",
    ),
};

export function registerClearSearch(server: McpServer): void {
  server.tool(
    "clear_search",
    "End the current search session or delete all sessions",
    inputShape,
    async (args) => {
      const store = loadStore();

      if (args.deleteAll) {
        const sessionCount = store.sessions.length;
        store.sessions = [];
        store.currentSessionId = null;
        saveStore(store);

        return {
          content: [
            {
              type: "text" as const,
              text: `Deleted all ${sessionCount} search sessions.`,
            },
          ],
        };
      }

      if (!store.currentSessionId) {
        return {
          content: [
            {
              type: "text" as const,
              text: "No active search session to clear.",
            },
          ],
        };
      }

      const session = store.sessions.find(
        (s) => s.id === store.currentSessionId,
      );
      store.currentSessionId = null;
      saveStore(store);

      return {
        content: [
          {
            type: "text" as const,
            text: `Ended session "${session?.criteria ?? "unknown"}" with ${session?.properties.length ?? 0} properties. Previous data is preserved.`,
          },
        ],
      };
    },
  );
}
