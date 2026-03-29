import type { FilterConfig, SearchSession } from "../types";

interface FilterBarProps {
  filters: FilterConfig;
  sessions: SearchSession[];
  onFiltersChange: (filters: FilterConfig) => void;
}

export function FilterBar({
  filters,
  sessions,
  onFiltersChange,
}: FilterBarProps) {
  const updateFilter = <K extends keyof FilterConfig>(
    key: K,
    value: FilterConfig[K],
  ) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    onFiltersChange({});
  };

  const hasActiveFilters = Object.values(filters).some(
    (v) => v !== undefined && v !== "",
  );

  return (
    <div className="rounded-lg border border-gray-800 bg-gray-900 p-4">
      <div className="flex flex-wrap items-end gap-3">
        {/* Price range */}
        <div className="flex gap-2">
          <label className="flex flex-col gap-1">
            <span className="text-xs text-gray-500">Min price</span>
            <input
              type="number"
              placeholder="0"
              value={filters.minPrice ?? ""}
              onChange={(e) =>
                updateFilter(
                  "minPrice",
                  e.target.value ? Number(e.target.value) : undefined,
                )
              }
              className="w-24 rounded border border-gray-700 bg-gray-800 px-2 py-1.5 text-sm text-gray-100 placeholder-gray-600 focus:border-blue-500 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-gray-500">Max price</span>
            <input
              type="number"
              placeholder="Any"
              value={filters.maxPrice ?? ""}
              onChange={(e) =>
                updateFilter(
                  "maxPrice",
                  e.target.value ? Number(e.target.value) : undefined,
                )
              }
              className="w-24 rounded border border-gray-700 bg-gray-800 px-2 py-1.5 text-sm text-gray-100 placeholder-gray-600 focus:border-blue-500 focus:outline-none"
            />
          </label>
        </div>

        {/* Bedrooms */}
        <label className="flex flex-col gap-1">
          <span className="text-xs text-gray-500">Bedrooms</span>
          <select
            value={filters.minBedrooms ?? ""}
            onChange={(e) =>
              updateFilter(
                "minBedrooms",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
            className="rounded border border-gray-700 bg-gray-800 px-2 py-1.5 text-sm text-gray-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="">Any</option>
            <option value="0">Studio</option>
            <option value="1">1+</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
          </select>
        </label>

        {/* Crime rating */}
        <label className="flex flex-col gap-1">
          <span className="text-xs text-gray-500">Max crime</span>
          <select
            value={filters.maxCrimeRating ?? ""}
            onChange={(e) =>
              updateFilter(
                "maxCrimeRating",
                (e.target.value as FilterConfig["maxCrimeRating"]) || undefined,
              )
            }
            className="rounded border border-gray-700 bg-gray-800 px-2 py-1.5 text-sm text-gray-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="">Any</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>

        {/* Max commute */}
        <div className="flex gap-2">
          <label className="flex flex-col gap-1">
            <span className="text-xs text-gray-500">Max commute (min)</span>
            <input
              type="number"
              placeholder="Any"
              value={filters.maxCommuteMinutes ?? ""}
              onChange={(e) =>
                updateFilter(
                  "maxCommuteMinutes",
                  e.target.value ? Number(e.target.value) : undefined,
                )
              }
              className="w-20 rounded border border-gray-700 bg-gray-800 px-2 py-1.5 text-sm text-gray-100 placeholder-gray-600 focus:border-blue-500 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-gray-500">Station</span>
            <select
              value={filters.commuteStation ?? "kingsCross"}
              onChange={(e) =>
                updateFilter(
                  "commuteStation",
                  e.target.value as FilterConfig["commuteStation"],
                )
              }
              className="rounded border border-gray-700 bg-gray-800 px-2 py-1.5 text-sm text-gray-100 focus:border-blue-500 focus:outline-none"
            >
              <option value="kingsCross">King's Cross</option>
              <option value="euston">Euston</option>
              <option value="liverpoolStreet">Liverpool St</option>
            </select>
          </label>
        </div>

        {/* Area */}
        <label className="flex flex-col gap-1">
          <span className="text-xs text-gray-500">Area</span>
          <input
            type="text"
            placeholder="Search area..."
            value={filters.area ?? ""}
            onChange={(e) => updateFilter("area", e.target.value || undefined)}
            className="w-32 rounded border border-gray-700 bg-gray-800 px-2 py-1.5 text-sm text-gray-100 placeholder-gray-600 focus:border-blue-500 focus:outline-none"
          />
        </label>

        {/* Property type */}
        <label className="flex flex-col gap-1">
          <span className="text-xs text-gray-500">Type</span>
          <select
            value={filters.propertyType ?? ""}
            onChange={(e) =>
              updateFilter("propertyType", e.target.value || undefined)
            }
            className="rounded border border-gray-700 bg-gray-800 px-2 py-1.5 text-sm text-gray-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="">Any</option>
            <option value="flat">Flat</option>
            <option value="house">House</option>
            <option value="studio">Studio</option>
            <option value="maisonette">Maisonette</option>
          </select>
        </label>

        {/* Session */}
        {sessions.length > 1 && (
          <label className="flex flex-col gap-1">
            <span className="text-xs text-gray-500">Session</span>
            <select
              value={filters.sessionId ?? ""}
              onChange={(e) =>
                updateFilter("sessionId", e.target.value || undefined)
              }
              className="max-w-48 rounded border border-gray-700 bg-gray-800 px-2 py-1.5 text-sm text-gray-100 focus:border-blue-500 focus:outline-none"
            >
              <option value="">All sessions</option>
              {sessions.map((session) => (
                <option key={session.id} value={session.id}>
                  {session.criteria} ({session.properties.length})
                </option>
              ))}
            </select>
          </label>
        )}

        {/* Clear */}
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="rounded border border-gray-700 bg-gray-800 px-3 py-1.5 text-sm text-gray-400 transition-colors hover:bg-gray-700 hover:text-gray-200"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
