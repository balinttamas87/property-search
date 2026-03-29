#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerSaveProperty } from "./tools/save-property.js";
import { registerCrimeData } from "./tools/crime-data.js";
import { registerCommuteTime } from "./tools/commute-time.js";
import { registerListProperties } from "./tools/list-properties.js";
import { registerClearSearch } from "./tools/clear-search.js";
import { registerSaveAreaReport } from "./tools/save-area-report.js";

const server = new McpServer({
  name: "property-search",
  version: "1.0.0",
});

registerSaveProperty(server);
registerCrimeData(server);
registerCommuteTime(server);
registerListProperties(server);
registerClearSearch(server);
registerSaveAreaReport(server);

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Property Search MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
