import type { Property, SortConfig } from "../types";
import { PropertyCard } from "./PropertyCard";

interface PropertyListProps {
  properties: Property[];
  totalCount: number;
  sortConfig: SortConfig;
  onSortChange: (config: SortConfig) => void;
}

const SORT_OPTIONS: { label: string; field: SortConfig["field"] }[] = [
  { label: "Price", field: "pricePerMonth" },
  { label: "Bedrooms", field: "bedrooms" },
  { label: "Area", field: "area" },
  { label: "Crime", field: "crimeRating" },
  { label: "King's Cross", field: "commuteKingsCross" },
  { label: "Euston", field: "commuteEuston" },
  { label: "Liverpool St", field: "commuteLiverpoolStreet" },
  { label: "Date found", field: "foundAt" },
];

export function PropertyList({
  properties,
  totalCount,
  sortConfig,
  onSortChange,
}: PropertyListProps) {
  const handleSortClick = (field: SortConfig["field"]) => {
    if (sortConfig.field === field) {
      onSortChange({
        field,
        direction: sortConfig.direction === "asc" ? "desc" : "asc",
      });
    } else {
      onSortChange({ field, direction: "asc" });
    }
  };

  if (totalCount === 0) {
    return (
      <div className="rounded-lg border border-gray-800 bg-gray-900 p-12 text-center">
        <p className="text-lg text-gray-500">No properties found.</p>
        <p className="mt-2 text-sm text-gray-600">
          Run{" "}
          <code className="rounded bg-gray-800 px-1.5 py-0.5 text-gray-400">
            /search-properties
          </code>{" "}
          in Claude Code to start searching.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Sort controls + count */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500">
          Showing <span className="text-gray-300">{properties.length}</span> of{" "}
          <span className="text-gray-300">{totalCount}</span> properties
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-gray-500">Sort by:</span>
          {SORT_OPTIONS.map((option) => {
            const isActive = sortConfig.field === option.field;
            return (
              <button
                key={option.field}
                onClick={() => handleSortClick(option.field)}
                className={`rounded px-2 py-1 text-xs transition-colors ${
                  isActive
                    ? "bg-blue-900 text-blue-300"
                    : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-300"
                }`}
              >
                {option.label}
                {isActive &&
                  (sortConfig.direction === "asc" ? " \u2191" : " \u2193")}
              </button>
            );
          })}
        </div>
      </div>

      {/* Property grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {properties.map((property) => (
          <PropertyCard key={property.id} property={property} />
        ))}
      </div>
    </div>
  );
}
