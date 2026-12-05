"use client";

import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Activity, TrendingUp } from "lucide-react";

const TABS = [
  { id: "climate", label: "Suhu & Udara" },
  { id: "soilLight", label: "Tanah & Cahaya" },
  { id: "ph", label: "pH Tanah" },
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-emerald-500/25 bg-[#0a160f]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md">
      <p className="mb-1.5 text-[11px] font-semibold text-emerald-100/60">
        Pukul {label}
      </p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div
            key={entry.dataKey}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <span className="flex items-center gap-1.5 text-emerald-100/80">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="tabular-nums font-semibold text-white">
              {entry.value !== null && entry.value !== undefined
                ? Number(entry.value).toFixed(entry.dataKey === "ph" ? 2 : 1)
                : "--"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SensorChart({ data = [], loading = false }) {
  const [activeTab, setActiveTab] = useState("climate");

  return (
    <section className="glass-card animate-enter rounded-2xl p-5 sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/15 text-emerald-400">
            <TrendingUp className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold tracking-tight text-white">
              Tren Histori Sensor
            </h2>
            <p className="text-xs text-emerald-100/50">
              30 pembacaan terbaru dari ESP32
            </p>
          </div>
        </div>

        {/* Filter pills */}
        <div className="inline-flex rounded-xl border border-white/10 bg-black/35 p-1 self-start sm:self-auto">
          {TABS.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                  selected
                    ? "bg-emerald-500/20 text-emerald-200 shadow-sm border border-emerald-400/25"
                    : "text-emerald-100/55 hover:text-emerald-100 border border-transparent"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-xl border border-white/5 bg-black/20">
          <div className="flex items-center gap-2 text-xs text-emerald-100/50">
            <Activity className="h-4 w-4 animate-pulse text-emerald-400" />
            Memuat histori sensor...
          </div>
        </div>
      ) : data.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-500/20 bg-black/20 px-4 text-center">
          <Activity className="h-6 w-6 text-emerald-400/60" />
          <p className="text-sm font-medium text-emerald-100/75">
            Belum ada histori grafik
          </p>
          <p className="max-w-sm text-xs text-emerald-100/45">
            Grafik tren akan terisi otomatis setelah ESP32 mengirimkan beberapa
            sampel pembacaan ke Supabase.
          </p>
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient id="gradTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#fb923c" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#fb923c" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradHum" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradSoil" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34d399" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradLight" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#fbbf24" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradPh" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.06)"
                vertical={false}
              />
              <XAxis
                dataKey="time"
                stroke="rgba(234,244,237,0.35)"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="rgba(234,244,237,0.35)"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                domain={activeTab === "ph" ? [3.5, 9.5] : ["auto", "auto"]}
              />
              <Tooltip content={<CustomTooltip />} />

              {activeTab === "climate" && (
                <>
                  <Area
                    type="monotone"
                    dataKey="suhu"
                    name="Suhu (°C)"
                    stroke="#fb923c"
                    strokeWidth={2.2}
                    fill="url(#gradTemp)"
                    connectNulls
                    animationDuration={600}
                  />
                  <Area
                    type="monotone"
                    dataKey="kelembaban"
                    name="Kelembapan (%)"
                    stroke="#38bdf8"
                    strokeWidth={2.2}
                    fill="url(#gradHum)"
                    connectNulls
                    animationDuration={600}
                  />
                </>
              )}

              {activeTab === "soilLight" && (
                <>
                  <Area
                    type="monotone"
                    dataKey="soil"
                    name="Kelembapan Tanah (%)"
                    stroke="#34d399"
                    strokeWidth={2.2}
                    fill="url(#gradSoil)"
                    connectNulls
                    animationDuration={600}
                  />
                  <Area
                    type="monotone"
                    dataKey="cahaya"
                    name="Cahaya (%)"
                    stroke="#fbbf24"
                    strokeWidth={2.2}
                    fill="url(#gradLight)"
                    connectNulls
                    animationDuration={600}
                  />
                </>
              )}

              {activeTab === "ph" && (
                <Area
                  type="monotone"
                  dataKey="ph"
                  name="pH Tanah"
                  stroke="#a78bfa"
                  strokeWidth={2.4}
                  fill="url(#gradPh)"
                  connectNulls
                  animationDuration={600}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
