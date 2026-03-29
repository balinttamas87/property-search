import { useState, useMemo } from "react";
import type { FilterConfig, SortConfig } from "./types";
import { useProperties } from "./hooks/useProperties";
import { useAreaResearch } from "./hooks/useAreaResearch";
import { filterProperties } from "./utils/filters";
import { sortProperties } from "./utils/sorting";
import { FilterBar } from "./components/FilterBar";
import { PropertyList } from "./components/PropertyList";
import { AreaResearchTable } from "./components/AreaResearchTable";

type Tab = "areas" | "properties";

export function App() {
  const { properties, sessions, loading, error, refresh } = useProperties();
  const {
    reports,
    loading: areasLoading,
    error: areasError,
    refresh: refreshAreas,
  } = useAreaResearch();
  const [activeTab, setActiveTab] = useState<Tab>("areas");
  const [filters, setFilters] = useState<FilterConfig>({});
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    field: "pricePerMonth",
    direction: "asc",
  });

  const displayedProperties = useMemo(() => {
    const filtered = filterProperties(properties, filters);
    return sortProperties(filtered, sortConfig);
  }, [properties, filters, sortConfig]);

  const totalAreas = reports.reduce((sum, r) => sum + r.areas.length, 0);

  const handleRefresh = () => {
    refresh();
    refreshAreas();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">Property Search</h1>
          <p className="text-sm text-gray-500">
            {reports.length} area report{reports.length !== 1 && "s"} &middot;{" "}
            {totalAreas} areas &middot; {properties.length} properties
          </p>
        </div>
        <button
          onClick={handleRefresh}
          className="rounded border border-gray-700 bg-gray-800 px-3 py-1.5 text-sm text-gray-400 transition-colors hover:bg-gray-700 hover:text-gray-200"
        >
          Refresh
        </button>
      </header>

      {/* Tabs */}
      <div className="mb-4 flex gap-1 rounded-lg border border-gray-800 bg-gray-900 p-1">
        <button
          onClick={() => setActiveTab("areas")}
          className={`flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "areas"
              ? "bg-gray-800 text-gray-100"
              : "text-gray-500 hover:text-gray-300"
          }`}
        >
          Area Research
          {reports.length > 0 && (
            <span className="ml-2 rounded-full bg-gray-700 px-1.5 py-0.5 text-xs">
              {totalAreas}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("properties")}
          className={`flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === "properties"
              ? "bg-gray-800 text-gray-100"
              : "text-gray-500 hover:text-gray-300"
          }`}
        >
          Properties
          {properties.length > 0 && (
            <span className="ml-2 rounded-full bg-gray-700 px-1.5 py-0.5 text-xs">
              {properties.length}
            </span>
          )}
        </button>
      </div>

      {(error || areasError) && (
        <div className="mb-4 rounded-lg border border-red-900 bg-red-950 p-3 text-sm text-red-400">
          {error || areasError}
        </div>
      )}

      {loading || areasLoading ? (
        <div className="flex items-center justify-center py-20">
          <p className="text-gray-500">Loading...</p>
        </div>
      ) : activeTab === "areas" ? (
        <AreaResearchTable reports={reports} />
      ) : (
        <>
          <div className="mb-4">
            <FilterBar
              filters={filters}
              sessions={sessions}
              onFiltersChange={setFilters}
            />
          </div>

          <PropertyList
            properties={displayedProperties}
            totalCount={properties.length}
            sortConfig={sortConfig}
            onSortChange={setSortConfig}
          />
        </>
      )}
    </div>
  );
}
