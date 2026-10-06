"use client";

import { useState } from "react";

export type DonutSlice = {
  label: string;
  value: number;
  color: string;
};

type InteractiveDonutChartProps = {
  slices: DonutSlice[];
  total: number;
  label: string;
  ariaLabel: string;
};

const center = 100;
const outerRadius = 82;
const innerRadius = 56;
const segmentGap = 3;

const pointOnCircle = (radius: number, angle: number) => {
  const radians = ((angle - 90) * Math.PI) / 180;
  return {
    x: center + radius * Math.cos(radians),
    y: center + radius * Math.sin(radians),
  };
};

const describeDonutSegment = (startAngle: number, endAngle: number) => {
  const start = pointOnCircle(outerRadius, startAngle);
  const end = pointOnCircle(outerRadius, endAngle);
  const innerEnd = pointOnCircle(innerRadius, endAngle);
  const innerStart = pointOnCircle(innerRadius, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  return [
    `M ${start.x} ${start.y}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${end.x} ${end.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${innerStart.x} ${innerStart.y}`,
    "Z",
  ].join(" ");
};

export default function InteractiveDonutChart({
  slices,
  total,
  label,
  ariaLabel,
}: InteractiveDonutChartProps) {
  const [activeSliceIndex, setActiveSliceIndex] = useState<number | null>(null);
  const visibleSlices = slices.filter((slice) => slice.value > 0);
  let currentAngle = 0;
  const activeSlice =
    activeSliceIndex === null ? null : visibleSlices[activeSliceIndex];

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
      <svg
        viewBox="0 0 200 200"
        role="img"
        aria-label={ariaLabel}
        className="h-52 w-52 shrink-0 overflow-visible"
      >
        <circle
          cx={center}
          cy={center}
          r={(outerRadius + innerRadius) / 2}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={outerRadius - innerRadius}
        />
        {total > 0 &&
          visibleSlices.map((slice, index) => {
            const sweep = (slice.value / total) * 360;
            const gap = visibleSlices.length > 1 ? segmentGap : 0;
            const startAngle = currentAngle + gap / 2;
            const endAngle =
              currentAngle +
              (sweep >= 359.99 ? 359.9 : sweep - gap / 2);
            currentAngle += sweep;

            if (endAngle <= startAngle) {
              return null;
            }

            const isActive = activeSliceIndex === index;

            return (
              <path
                key={slice.label}
                d={describeDonutSegment(startAngle, endAngle)}
                fill={slice.color}
                stroke={slice.color}
                strokeWidth={isActive ? 2 : 0}
                tabIndex={0}
                aria-label={`${slice.label}: ${slice.value} of ${total}`}
                className="cursor-pointer outline-none transition duration-150 hover:brightness-125 focus:brightness-125"
                style={{
                  filter: isActive
                    ? `drop-shadow(0 0 10px ${slice.color})`
                    : undefined,
                  transform: isActive ? "scale(1.06)" : undefined,
                  transformOrigin: `${center}px ${center}px`,
                }}
                onPointerEnter={() => setActiveSliceIndex(index)}
                onPointerLeave={() => setActiveSliceIndex(null)}
                onFocus={() => setActiveSliceIndex(index)}
                onBlur={() => setActiveSliceIndex(null)}
              />
            );
          })}
        <text
          x={center}
          y={center - 3}
          textAnchor="middle"
          className="fill-white text-[22px] font-semibold"
        >
          {activeSlice?.value ?? total}
        </text>
        <text
          x={center}
          y={center + 17}
          textAnchor="middle"
          className="fill-white/50 text-[9px] uppercase tracking-[0.12em]"
        >
          {activeSlice?.label ?? label}
        </text>
      </svg>

      <div className="w-full space-y-3 sm:w-auto">
        {slices.map((slice) => (
          <div key={slice.label} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-sm"
              style={{ backgroundColor: slice.color }}
            />
            <span className="text-sm text-white/75">{slice.label}</span>
            <span className="ml-auto font-semibold text-white sm:ml-4">
              {slice.value}
            </span>
          </div>
        ))}
        <p className="border-t border-white/10 pt-3 text-xs text-white/40">
          {total} {label.toLowerCase()} total
        </p>
      </div>
    </div>
  );
}
