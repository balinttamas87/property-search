import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";
import type {
  DataStore,
  SearchSession,
  Property,
  AreaResearchReport,
} from "../types.js";

function getDataDir(): string {
  const dataDir = process.env.DATA_DIR ?? "./data";
  const resolvedDir = resolve(dataDir);

  if (!existsSync(resolvedDir)) {
    mkdirSync(resolvedDir, { recursive: true });
  }

  return resolvedDir;
}

function getDataPath(): string {
  return resolve(getDataDir(), "properties.json");
}

function getAreaResearchPath(): string {
  return resolve(getDataDir(), "area-research.json");
}

export function loadAreaReports(): AreaResearchReport[] {
  const dataPath = getAreaResearchPath();

  if (!existsSync(dataPath)) {
    return [];
  }

  const raw = readFileSync(dataPath, "utf-8");
  return JSON.parse(raw) as AreaResearchReport[];
}

export function saveAreaReport(report: AreaResearchReport): void {
  const reports = loadAreaReports();
  reports.push(report);
  const dataPath = getAreaResearchPath();
  writeFileSync(dataPath, JSON.stringify(reports, null, 2), "utf-8");
}

export function loadStore(): DataStore {
  const dataPath = getDataPath();

  if (!existsSync(dataPath)) {
    return { sessions: [], currentSessionId: null };
  }

  const raw = readFileSync(dataPath, "utf-8");
  return JSON.parse(raw) as DataStore;
}

export function saveStore(store: DataStore): void {
  const dataPath = getDataPath();
  writeFileSync(dataPath, JSON.stringify(store, null, 2), "utf-8");
}

export function ensureSession(
  store: DataStore,
  criteria: string,
): SearchSession {
  if (store.currentSessionId) {
    const existing = store.sessions.find(
      (s) => s.id === store.currentSessionId,
    );
    if (existing) return existing;
  }

  const session: SearchSession = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    criteria,
    properties: [],
  };

  store.sessions.push(session);
  store.currentSessionId = session.id;
  return session;
}

export function getCurrentSession(store: DataStore): SearchSession | null {
  if (!store.currentSessionId) return null;
  return store.sessions.find((s) => s.id === store.currentSessionId) ?? null;
}

export function isDuplicate(
  session: SearchSession,
  property: Property,
): boolean {
  return session.properties.some(
    (existing) =>
      existing.address.toLowerCase() === property.address.toLowerCase() ||
      existing.listings.some((existingListing) =>
        property.listings.some(
          (newListing) => existingListing.url === newListing.url,
        ),
      ),
  );
}
