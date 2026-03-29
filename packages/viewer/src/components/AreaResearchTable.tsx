import type { AreaResearchReport } from "../types";
import { CommuteIndicator } from "./CommuteIndicator";

interface AreaResearchTableProps {
  reports: AreaResearchReport[];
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

function getStatusColor(passed: boolean): string {
  return passed ? "text-emerald-400" : "text-red-400 line-through opacity-60";
}

export function AreaResearchTable({ reports }: AreaResearchTableProps) {
  if (reports.length === 0) {
    return (
      <div className="rounded-lg border border-gray-800 bg-gray-900 p-12 text-center">
        <p className="text-lg text-gray-500">No area research yet.</p>
        <p className="mt-2 text-sm text-gray-600">
          Run{" "}
          <code className="rounded bg-gray-800 px-1.5 py-0.5 text-gray-400">
            /research-areas
          </code>{" "}
          in Claude Code to start researching areas.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {reports.map((report) => {
        const passedCount = report.areas.filter(
          (a) => a.passedCrimeFilter && a.passedCommuteFilter,
        ).length;

        return (
          <div
            key={report.id}
            className="rounded-lg border border-gray-800 bg-gray-900 overflow-hidden"
          >
            {/* Report header */}
            <div className="border-b border-gray-800 bg-gray-900 px-5 py-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-100">
                    {report.criteria}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {new Date(report.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <div className="flex gap-3 text-xs">
                  <span className="rounded bg-gray-800 px-2 py-1 text-gray-400">
                    Max crime: {report.maxCrimeRating}
                  </span>
                  <span className="rounded bg-gray-800 px-2 py-1 text-gray-400">
                    Max commute: {report.maxCommuteMinutes} min
                  </span>
                  <span className="rounded bg-emerald-900 px-2 py-1 text-emerald-300">
                    {passedCount}/{report.areas.length} passed
                  </span>
                </div>
              </div>
            </div>

            {/* Results table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-800 text-left text-xs text-gray-500">
                    <th className="px-4 py-2.5">Rank</th>
                    <th className="px-4 py-2.5">Area</th>
                    <th className="px-4 py-2.5">Postcode</th>
                    <th className="px-4 py-2.5">Crime</th>
                    <th className="px-4 py-2.5">Crimes/mo</th>
                    <th className="px-4 py-2.5">Commute</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {report.areas
                    .sort((a, b) => {
                      // Ranked areas first, then unranked
                      if (a.rank !== null && b.rank !== null)
                        return a.rank - b.rank;
                      if (a.rank !== null) return -1;
                      if (b.rank !== null) return 1;
                      return 0;
                    })
                    .map((area) => {
                      const passed =
                        area.passedCrimeFilter && area.passedCommuteFilter;

                      return (
                        <tr
                          key={`${area.area}-${area.postcode}`}
                          className={`border-b border-gray-800/50 ${passed ? "" : "opacity-50"}`}
                        >
                          <td className="px-4 py-2.5 font-mono text-gray-400">
                            {area.rank ?? "—"}
                          </td>
                          <td
                            className={`px-4 py-2.5 font-medium ${getStatusColor(passed)}`}
                          >
                            {area.area}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-xs text-gray-500">
                            {area.postcode}
                          </td>
                          <td className="px-4 py-2.5">
                            {area.crimeData ? (
                              <span
                                className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${getCrimeColor(area.crimeData.rating)}`}
                              >
                                {area.crimeData.rating.toUpperCase()}
                              </span>
                            ) : (
                              <span className="text-xs text-gray-600">N/A</span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-gray-400">
                            {area.crimeData?.totalCrimesLastMonth ?? "—"}
                          </td>
                          <td className="px-4 py-2.5">
                            <div className="flex flex-wrap gap-1">
                              <CommuteIndicator
                                stationName="KX"
                                minutes={area.commuteMinutes.kingsCross}
                              />
                              <CommuteIndicator
                                stationName="Eus"
                                minutes={area.commuteMinutes.euston}
                              />
                              <CommuteIndicator
                                stationName="Liv"
                                minutes={area.commuteMinutes.liverpoolStreet}
                              />
                            </div>
                          </td>
                          <td className="px-4 py-2.5">
                            {passed ? (
                              <span className="text-xs text-emerald-400">
                                Passed
                              </span>
                            ) : !area.passedCrimeFilter ? (
                              <span className="text-xs text-red-400">
                                Crime too high
                              </span>
                            ) : (
                              <span className="text-xs text-red-400">
                                Commute too long
                              </span>
                            )}
                          </td>
                          <td className="max-w-48 truncate px-4 py-2.5 text-xs text-gray-500">
                            {area.notes || "—"}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}
