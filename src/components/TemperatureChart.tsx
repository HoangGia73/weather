import { useMemo } from "react";
import type { HourlyForecast, Units } from "../types/weather";
import { formatTemperature } from "../utils/weather";

interface TemperatureChartProps {
  data: HourlyForecast[];
  units: Units;
}

const CHART_HEIGHT = 280;
const CHART_WIDTH = 640;
const HOUR_COUNT = 11;
const HOUR_MS = 60 * 60 * 1000;
const SHIFT_HOURS = 7;

const createHourLabelFormatter = (startTimestamp: number) => {
  const now = new Date();
  now.setMinutes(0, 0, 0);
  const baseLocalMs = now.getTime();
  const offset = startTimestamp - baseLocalMs;

  return (index: number) => {
    const target = baseLocalMs + offset + index * HOUR_MS - SHIFT_HOURS * HOUR_MS;
    const labelDate = new Date(target);
    labelDate.setMinutes(0, 0, 0);
    const hours = labelDate.getHours().toString().padStart(2, "0");
    return `${hours}:00`;
  };
};

const TemperatureChart = ({ data, units }: TemperatureChartProps) => {
  const series = data.slice(0, HOUR_COUNT);
  if (!series.length) {
    return null;
  }

  const temps = series.map((point) => point.temperature);
  const minTempRaw = Math.min(...temps);
  const maxTempRaw = Math.max(...temps);
  const baselineTemp = Math.floor(minTempRaw) - 2;
  const topTemp = Math.max(Math.ceil(maxTempRaw + 2), baselineTemp + 4);
  const range = topTemp - baselineTemp || 1;
  const stepX = CHART_WIDTH / Math.max(series.length - 1, 1);

  const points = series.map((point, index) => {
    const x = index * stepX;
    const clampedTemp = Math.max(Math.min(point.temperature, topTemp), baselineTemp);
    const y = CHART_HEIGHT - ((clampedTemp - baselineTemp) / range) * CHART_HEIGHT;
    return { x, y };
  });

  const pathD = points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`)
    .join(" ");

  const areaD = `${points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`)
    .join(" ")} L${points[points.length - 1]?.x},${CHART_HEIGHT} L0,${CHART_HEIGHT} Z`;

  const formatHourLabel = useMemo(
    () => createHourLabelFormatter(series[0].timestamp),
    [series]
  );

  return (
    <section className="rounded-3xl bg-white/70 p-4 pb-12 shadow-soft-lg ring-1 ring-white/40 backdrop-blur dark:bg-slate-900/70 dark:ring-white/10">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-100">
          Nhiet do 10 gio toi
        </h3>
        <span className="text-xs uppercase tracking-widest text-slate-400 dark:text-slate-500">
          Cap nhat moi gio
        </span>
      </div>
      <div className="mt-6">
        <svg
          className="h-80 w-full"
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          role="img"
          aria-label="Bieu do nhiet do theo gio"
        >
          <defs>
            <linearGradient id="temp-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="rgba(59,130,246,0.35)" />
              <stop offset="100%" stopColor="rgba(59,130,246,0.05)" />
            </linearGradient>
          </defs>
          <path d={areaD} fill="url(#temp-fill)" stroke="none" />
          <path d={pathD} fill="none" stroke="#3B82F6" strokeWidth="3" strokeLinecap="round" />
          {points.map((point, index) => {
            const temperature = formatTemperature(series[index].temperature, units, 0);
            return (
              <g key={index}>
                <circle cx={point.x} cy={point.y} r={5} className="fill-white stroke-primary-500 stroke-2" />
                <text
                  x={point.x}
                  y={point.y - 16}
                  textAnchor="middle"
                  className="fill-slate-600 text-xs font-semibold dark:fill-slate-100"
                >
                  {temperature}
                </text>
              </g>
            );
          })}
          <line
            x1={0}
            y1={CHART_HEIGHT}
            x2={CHART_WIDTH}
            y2={CHART_HEIGHT}
            stroke="rgba(148, 163, 184, 0.25)"
            strokeWidth="1"
          />
          {series.map((_, index) => {
            const x = index * stepX;
            return (
              <g key={`hour-label-${index}`}>
                <line
                  x1={x}
                  y1={CHART_HEIGHT}
                  x2={x}
                  y2={CHART_HEIGHT - 6}
                  stroke="rgba(148, 163, 184, 0.4)"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={CHART_HEIGHT - 10}
                  textAnchor="middle"
                  className="fill-slate-500 text-xs dark:fill-slate-400"
                >
                  {formatHourLabel(index)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
};

export default TemperatureChart;





