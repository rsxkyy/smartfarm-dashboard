"use client";

const COLOR_MAP = {
  emerald: {
    iconBg: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
    glow: "from-emerald-500/10",
    bar: "from-emerald-600 to-emerald-400",
  },
  orange: {
    iconBg: "bg-orange-500/15 text-orange-400 border-orange-500/25",
    glow: "from-orange-500/10",
    bar: "from-orange-600 to-amber-400",
  },
  sky: {
    iconBg: "bg-sky-500/15 text-sky-400 border-sky-500/25",
    glow: "from-sky-500/10",
    bar: "from-sky-600 to-cyan-400",
  },
  amber: {
    iconBg: "bg-amber-500/15 text-amber-400 border-amber-500/25",
    glow: "from-amber-500/10",
    bar: "from-amber-600 to-yellow-400",
  },
  violet: {
    iconBg: "bg-violet-500/15 text-violet-400 border-violet-500/25",
    glow: "from-violet-500/10",
    bar: "from-violet-600 to-fuchsia-400",
  },
};

const BADGE_TONES = {
  good: "bg-emerald-500/12 text-emerald-300 border-emerald-500/25",
  warn: "bg-amber-500/12 text-amber-300 border-amber-500/25",
  bad: "bg-rose-500/12 text-rose-300 border-rose-500/25",
  neutral: "bg-white/6 text-emerald-100/60 border-white/10",
};

export default function SensorCard({
  title,
  value,
  unit,
  icon: Icon,
  color = "emerald",
  badge,
  badgeTone = "neutral",
  subtext,
  progress,
  delay = 0,
}) {
  const palette = COLOR_MAP[color] || COLOR_MAP.emerald;
  const clampedProgress =
    typeof progress === "number" && !Number.isNaN(progress)
      ? Math.max(0, Math.min(100, progress))
      : null;

  return (
    <article
      style={{ animationDelay: `${delay}ms` }}
      className="glass-card animate-enter relative overflow-hidden rounded-xl sm:rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between group"
    >
      {/* Subtle top corner gradient */}
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${palette.glow} via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100`}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-medium leading-snug tracking-wide text-emerald-100/65">
            {title}
          </span>
          {Icon && (
            <div
              className={`flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg sm:rounded-xl border transition-transform duration-300 group-hover:scale-110 ${palette.iconBg}`}
            >
              <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.2} />
            </div>
          )}
        </div>

        <div className="mt-2 sm:mt-2.5 flex items-baseline gap-1">
          <span className="tabular-nums text-xl sm:text-2xl font-bold tracking-tight text-white transition-all duration-300">
            {value ?? "--"}
          </span>
          {unit && (
            <span className="text-xs font-medium text-emerald-100/50">
              {unit}
            </span>
          )}
        </div>

        {badge && (
          <div className="mt-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide transition-colors duration-300 ${
                BADGE_TONES[badgeTone] || BADGE_TONES.neutral
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  badgeTone === "good"
                    ? "bg-emerald-400"
                    : badgeTone === "warn"
                    ? "bg-amber-400"
                    : badgeTone === "bad"
                    ? "bg-rose-400"
                    : "bg-emerald-100/40"
                }`}
              />
              {badge}
            </span>
          </div>
        )}
      </div>

      {(clampedProgress !== null || subtext) && (
        <div className="relative z-10 mt-2.5 sm:mt-3">
          {clampedProgress !== null && (
            <div className="mb-1.5 h-1 w-full overflow-hidden rounded-full bg-white/8">
              <div
                className={`relative h-full rounded-full bg-gradient-to-r ${palette.bar} transition-all duration-700 ease-out`}
                style={{ width: `${clampedProgress}%` }}
              />
            </div>
          )}
          {subtext && (
            <p className="text-[10px] sm:text-[11px] leading-snug text-emerald-100/50 break-words">
              {subtext}
            </p>
          )}
        </div>
      )}
    </article>
  );
}
