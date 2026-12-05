"use client";

import { Loader2, Lock, Sparkles } from "lucide-react";

export default function ActuatorCard({
  device,
  title,
  subtitle,
  icon: Icon,
  isOn,
  isAuto,
  hint,
  pending = false,
  spinWhenOn = false,
  onModeChange,
  onManualToggle,
  delay = 0,
}) {
  const active = Boolean(isOn);
  const auto = Boolean(isAuto);

  return (
    <article
      style={{ animationDelay: `${delay}ms` }}
      className={`glass-card animate-enter relative overflow-hidden rounded-2xl p-5 sm:p-6 transition-all duration-300 ${
        active
          ? "border-emerald-400/35 shadow-[0_12px_36px_-10px_rgba(16,185,129,0.28)]"
          : ""
      }`}
    >
      {/* Active ambient aura */}
      <div
        className={`pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full blur-3xl transition-opacity duration-500 ${
          active ? "bg-emerald-500/20 opacity-100" : "bg-emerald-500/5 opacity-0"
        }`}
      />

      {/* Top header */}
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div
            className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-all duration-300 ${
              active
                ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.25)]"
                : "border-white/10 bg-white/5 text-emerald-100/55"
            }`}
          >
            {Icon && (
              <Icon
                className={`h-5 w-5 transition-transform duration-300 ${
                  active && spinWhenOn ? "animate-spin-slow" : ""
                }`}
                strokeWidth={2.1}
              />
            )}
          </div>
          <div>
            <h3 className="text-base font-semibold tracking-tight text-white">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-emerald-100/50 mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>

        {/* Status Pill */}
        <div className="flex items-center gap-2">
          {pending && (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-400" />
          )}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition-colors duration-300 ${
              auto
                ? "border-emerald-500/30 bg-emerald-500/12 text-emerald-300"
                : "border-amber-500/30 bg-amber-500/12 text-amber-300"
            }`}
          >
            {auto ? (
              <Sparkles className="h-2.5 w-2.5" />
            ) : (
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            )}
            {auto ? "Otomatis" : "Manual"}
          </span>
        </div>
      </div>

      {/* Live Output State */}
      <div className="relative z-10 mt-5 flex items-center justify-between rounded-xl border border-white/6 bg-black/25 px-4 py-3">
        <div className="flex items-center gap-3">
          <span
            className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${
              active
                ? "bg-emerald-400 shadow-[0_0_10px_#34d399,0_0_20px_rgba(52,211,153,0.45)] animate-pulse"
                : "bg-emerald-950 ring-1 ring-white/15"
            }`}
          />
          <span
            className={`text-xl font-bold tracking-tight transition-colors duration-300 ${
              active ? "text-emerald-300" : "text-emerald-100/45"
            }`}
          >
            {active ? "ON" : "OFF"}
          </span>
        </div>
        <span className="text-xs text-emerald-100/55">
          {active ? "Perangkat sedang berjalan" : "Perangkat dalam siaga"}
        </span>
      </div>

      {/* Segmented Mode Control with smooth sliding indicator */}
      <div className="relative z-10 mt-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100/50">
            Mode Pengoperasian
          </span>
        </div>
        <div
          role="group"
          aria-label={`Mode ${title}`}
          className="relative grid grid-cols-2 rounded-xl border border-white/10 bg-black/35 p-1"
        >
          {/* Sliding pill */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg border transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              auto
                ? "translate-x-0 border-emerald-400/30 bg-gradient-to-br from-emerald-500/30 to-emerald-600/20 shadow-sm"
                : "translate-x-full border-amber-400/30 bg-gradient-to-br from-amber-500/25 to-orange-600/20 shadow-sm"
            }`}
          />
          <button
            type="button"
            disabled={pending}
            onClick={() => onModeChange?.(device, "auto")}
            className={`relative z-10 cursor-pointer rounded-lg py-2 text-xs font-semibold tracking-wider transition-colors duration-200 ${
              auto
                ? "text-emerald-200"
                : "text-emerald-100/50 hover:text-emerald-100"
            }`}
          >
            AUTO
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => onModeChange?.(device, "manual")}
            className={`relative z-10 cursor-pointer rounded-lg py-2 text-xs font-semibold tracking-wider transition-colors duration-200 ${
              !auto
                ? "text-amber-200"
                : "text-emerald-100/50 hover:text-emerald-100"
            }`}
          >
            MANUAL
          </button>
        </div>
      </div>

      {/* Tactile Manual Switch */}
      <div
        className={`relative z-10 mt-3 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-all duration-300 ${
          auto
            ? "border-white/5 bg-black/15 opacity-75"
            : "border-emerald-500/20 bg-black/30 hover:border-emerald-500/35"
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
            {auto && <Lock className="h-3 w-3 text-emerald-100/50" />}
            <span>Kontrol Manual</span>
          </div>
          <p className="mt-0.5 text-[11px] text-emerald-100/55 truncate">
            {auto
              ? active
                ? "ON · dikendalikan otomatis"
                : "OFF · dikendalikan otomatis"
              : active
              ? "ON · manual aktif"
              : "OFF · manual nonaktif"}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={active}
          aria-label={`Toggle manual ${title}`}
          disabled={auto || pending}
          onClick={() => onManualToggle?.(device, !active)}
          className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            auto || pending ? "cursor-not-allowed opacity-45" : "cursor-pointer"
          } ${
            active
              ? "border-emerald-400/50 bg-gradient-to-r from-emerald-600 to-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.35)]"
              : "border-white/15 bg-white/10"
          }`}
        >
          <span
            className={`inline-block h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
              active ? "translate-x-7" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      {/* Helper Hint */}
      {hint && (
        <p className="relative z-10 mt-3 text-[11px] leading-relaxed text-emerald-100/50">
          {hint}
        </p>
      )}
    </article>
  );
}
