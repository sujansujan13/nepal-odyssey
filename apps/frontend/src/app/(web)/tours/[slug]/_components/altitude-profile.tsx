import React from "react";
import type { IItineraryDay } from "@starter/types";
import { TrendingUp } from "lucide-react";

interface AltitudeProfileProps {
  itinerary: IItineraryDay[];
}

export function AltitudeProfile({ itinerary }: AltitudeProfileProps) {
  // Extract days with valid elevations
  const dataPoints = itinerary
    .filter((day) => typeof day.elevationMeters === "number" && day.elevationMeters > 0)
    .map((day) => ({
      day: day.dayNumber,
      title: day.title.split("(")[0].trim(),
      elevation: day.elevationMeters as number,
    }));

  if (dataPoints.length < 2) return null;

  const minElev = Math.min(...dataPoints.map((d) => d.elevation));
  const maxElev = Math.max(...dataPoints.map((d) => d.elevation));
  const range = maxElev - minElev || 1;

  // Chart dimensions
  const width = 800;
  const height = 220;
  const padding = 40;

  // Generate SVG path points
  const points = dataPoints.map((d, index) => {
    const x = padding + (index / (dataPoints.length - 1)) * (width - 2 * padding);
    const y = height - padding - ((d.elevation - minElev) / range) * (height - 2 * padding);
    return { x, y, ...d };
  });

  const pathD = points.reduce((acc, p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`), "");
  const fillD = `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-amber-500" />
          <h3 className="font-serif text-lg font-bold text-zinc-900 dark:text-white">
            Altitude Profile & Acclimatization Curve
          </h3>
        </div>
        <div className="text-xs font-mono text-zinc-500">
          Max: <span className="font-bold text-amber-500">{maxElev.toLocaleString()}m</span>
        </div>
      </div>

      <div className="relative overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[500px]">
          <defs>
            <linearGradient id="altitudeGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Area Fill */}
          <path d={fillD} fill="url(#altitudeGradient)" />

          {/* Line Stroke */}
          <path d={pathD} fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />

          {/* Data Points */}
          {points.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="4" className="fill-amber-500 stroke-white dark:stroke-zinc-900 stroke-2" />
              <text
                x={p.x}
                y={p.y - 10}
                textAnchor="middle"
                className="fill-zinc-700 dark:fill-zinc-300 text-[10px] font-mono font-medium"
              >
                {p.elevation}m
              </text>
              <text
                x={p.x}
                y={height - padding + 16}
                textAnchor="middle"
                className="fill-zinc-500 text-[10px] font-mono"
              >
                D{p.day}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <p className="text-[11px] font-mono text-zinc-500 mt-3 text-center">
        *Visualized based on planned night-stop elevations. Acclimatization days feature higher daytime active hikes.
      </p>
    </div>
  );
}
