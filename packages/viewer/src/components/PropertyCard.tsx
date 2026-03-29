import { useState } from "react";
import type { Property } from "../types";
import { CommuteIndicator } from "./CommuteIndicator";

interface PropertyCardProps {
  property: Property;
}

function getCrimeColor(rating: string): string {
  switch (rating) {
    case "low":
      return "bg-emerald-900 text-emerald-300";
    case "medium":
      return "bg-amber-900 text-amber-300";
    case "high":
      return "bg-red-900 text-red-300";
    default:
      return "bg-gray-700 text-gray-400";
  }
}

function getSourceColor(source: string): string {
  const lowered = source.toLowerCase();
  if (lowered.includes("rightmove")) return "bg-cyan-900 text-cyan-300";
  if (lowered.includes("zoopla")) return "bg-purple-900 text-purple-300";
  if (lowered.includes("openrent")) return "bg-blue-900 text-blue-300";
  return "bg-gray-700 text-gray-300";
}

export function PropertyCard({ property }: PropertyCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-lg border border-gray-800 bg-gray-900 p-5 transition-colors hover:border-gray-700">
      <div className="mb-3 flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold text-gray-100 leading-tight">
          {property.title}
        </h3>
        <span className="shrink-0 text-xl font-bold text-emerald-400">
          &pound;{property.pricePerMonth.toLocaleString()}
          <span className="text-sm font-normal text-gray-500">/mo</span>
        </span>
      </div>

      <p className="mb-2 text-sm text-gray-400">{property.address}</p>

      <div className="mb-3 flex flex-wrap gap-2 text-sm">
        <span className="rounded bg-gray-800 px-2 py-0.5">
          {property.bedrooms} bed
        </span>
        <span className="rounded bg-gray-800 px-2 py-0.5">
          {property.bathrooms} bath
        </span>
        <span className="rounded bg-gray-800 px-2 py-0.5">
          {property.propertyType}
        </span>
        {property.furnished && (
          <span className="rounded bg-gray-800 px-2 py-0.5">
            {property.furnished}
          </span>
        )}
      </div>

      {/* Crime data */}
      <div className="mb-3">
        {property.crimeData ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${getCrimeColor(property.crimeData.rating)}`}
          >
            Crime: {property.crimeData.rating.toUpperCase()} (
            {property.crimeData.totalCrimesLastMonth}/month)
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-gray-700 px-2.5 py-0.5 text-xs font-medium text-gray-400">
            Crime: N/A
          </span>
        )}
      </div>

      {/* Commute times */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        <CommuteIndicator
          stationName="King's X"
          minutes={property.commuteMinutes.kingsCross}
        />
        <CommuteIndicator
          stationName="Euston"
          minutes={property.commuteMinutes.euston}
        />
        <CommuteIndicator
          stationName="Liverpool St"
          minutes={property.commuteMinutes.liverpoolStreet}
        />
      </div>

      {/* Listing sources */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {property.listings.map((listing, index) => (
          <a
            key={index}
            href={listing.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-opacity hover:opacity-80 ${getSourceColor(listing.source)}`}
          >
            {listing.source}
            {listing.agentName && ` - ${listing.agentName}`}
          </a>
        ))}
      </div>

      {/* Description */}
      {property.description && (
        <div className="text-sm text-gray-400">
          <p className={expanded ? "" : "line-clamp-2"}>
            {property.description}
          </p>
          {property.description.length > 150 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-1 text-xs text-blue-400 hover:text-blue-300"
            >
              {expanded ? "Show less" : "Show more"}
            </button>
          )}
        </div>
      )}

      {property.notes && (
        <p className="mt-2 rounded bg-gray-800 p-2 text-xs text-gray-500 italic">
          {property.notes}
        </p>
      )}
    </div>
  );
}
