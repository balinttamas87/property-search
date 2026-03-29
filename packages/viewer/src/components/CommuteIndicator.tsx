interface CommuteIndicatorProps {
  stationName: string;
  minutes: number | null;
}

function getColor(minutes: number | null): string {
  if (minutes === null) return "bg-gray-700 text-gray-400";
  if (minutes < 30) return "bg-emerald-900 text-emerald-300";
  if (minutes <= 45) return "bg-amber-900 text-amber-300";
  return "bg-red-900 text-red-300";
}

export function CommuteIndicator({
  stationName,
  minutes,
}: CommuteIndicatorProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${getColor(minutes)}`}
    >
      {stationName}: {minutes !== null ? `${minutes} min` : "N/A"}
    </span>
  );
}
