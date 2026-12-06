"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Cpu,
  Droplet,
  Droplets,
  Fan,
  FlaskConical,
  Gauge,
  Leaf,
  Lightbulb,
  Microscope,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sprout,
  Sun,
  Thermometer,
  Timer,
  Waves,
} from "lucide-react";
import SensorCard from "./SensorCard";
import ActuatorCard from "./ActuatorCard";
import SensorChart from "./SensorChart";

function fmt(v, decimals = 1) {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return "--";
  return Number(v).toFixed(decimals);
}

function formatTime(iso) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

const ACTUATOR_META = [
  {
    device: "pump",
    title: "Pompa Air",
    subtitle: "Irigasi kelembapan tanah",
    icon: Droplets,
    onKey: "pumpOn",
    autoKey: "pumpAuto",
    spinWhenOn: false,
    autoHint:
      "Pompa dikendalikan fuzzy berdasarkan kelembapan tanah. Switch terkunci dalam mode otomatis.",
    manualHint:
      "Mode manual: geser switch untuk menyalakan atau mematikan pompa.",
  },
  {
    device: "fan",
    title: "Kipas Pendingin",
    subtitle: "Sirkulasi & pendingin suhu",
    icon: Fan,
    onKey: "fanOn",
    autoKey: "fanAuto",
    spinWhenOn: true,
    autoHint:
      "Kipas dikendalikan fuzzy berdasarkan suhu DHT22. Switch terkunci dalam mode otomatis.",
    manualHint:
      "Mode manual: geser switch untuk menyalakan atau mematikan kipas.",
  },
  {
    device: "phpump",
    title: "Pompa Larutan pH",
    subtitle: "Dosis dolomit satu arah",
    icon: FlaskConical,
    onKey: "phPumpOn",
    autoKey: "phPumpAuto",
    spinWhenOn: false,
    autoHint:
      "Pompa dolomit satu arah: AUTO memerlukan validasi probe tanah, konsentrasi suspensi, dan debit pompa.",
    manualHint:
      "Mode manual: pulsa 0,10 g; tetap perlu setelan suspensi/debit dan dibatasi total dosis serta jeda 7 hari.",
  },
  {
    device: "lamp",
    title: "Lampu Tanaman",
    subtitle: "Grow light berbasis LDR",
    icon: Lightbulb,
    onKey: "lampOn",
    autoKey: "lampAuto",
    spinWhenOn: false,
    autoHint:
      "Mode AUTO: fuzzy LDR menyalakan lampu saat gelap dan mematikannya saat terang. Indeks LDR bukan lux/PPFD.",
    manualHint:
      "Mode manual: geser switch untuk menyalakan atau mematikan lampu.",
  },
];

export default function DashboardClient() {
  const [status, setStatus] = useState(null);
  const [connectionState, setConnectionState] = useState("connecting"); // connecting | online | waiting | error
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [pendingDevices, setPendingDevices] = useState({});
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [sectionFilter, setSectionFilter] = useState("all");
  const [toast, setToast] = useState({ visible: false, message: "", tone: "success" });

  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, tone = "success") => {
    setToast({ visible: true, message, tone });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2400);
  }, []);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/status", { cache: "no-store" });
      if (!res.ok) throw new Error("Gagal mengambil status");
      const data = await res.json();
      if (!data.connected) {
        setConnectionState("waiting");
        return;
      }
      setStatus(data);
      setConnectionState("online");
    } catch {
      setConnectionState("error");
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/history", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.history)) {
        setHistory(data.history);
      }
    } catch {
      // ignore transient chart errors
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([fetchStatus(), fetchHistory()]);
    setTimeout(() => setIsRefreshing(false), 350);
  };

  useEffect(() => {
    let active = true;

    const initialLoad = async () => {
      if (!active) return;
      await Promise.all([fetchStatus(), fetchHistory()]);
    };

    initialLoad();
    const statusInterval = setInterval(() => {
      void fetchStatus();
    }, 2000);
    const historyInterval = setInterval(() => {
      void fetchHistory();
    }, 15000);

    return () => {
      active = false;
      clearInterval(statusInterval);
      clearInterval(historyInterval);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [fetchStatus, fetchHistory]);

  const sendCommand = async (path, body) => {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(body),
    });
    if (!res.ok) {
      let msg = await res.text();
      try {
        const parsed = JSON.parse(msg);
        msg = parsed.message || msg;
      } catch {
        // plain text fallback
      }
      throw new Error(msg || "Perintah gagal dikirim");
    }
    return res.json();
  };

  const handleModeChange = async (device, mode) => {
    const meta = ACTUATOR_META.find((a) => a.device === device);
    const autoKey = meta?.autoKey;
    const prevStatus = status;

    setPendingDevices((prev) => ({ ...prev, [device]: true }));
    if (autoKey && status) {
      setStatus((prev) => (prev ? { ...prev, [autoKey]: mode === "auto" } : prev));
    }

    try {
      await sendCommand("/api/mode", { device, mode });
      showToast(
        `Mode ${meta?.title || device} diubah ke ${mode.toUpperCase()}`,
        "success"
      );
      await fetchStatus();
    } catch (err) {
      setStatus(prevStatus);
      showToast(err.message || "Gagal mengubah mode", "error");
      await fetchStatus();
    } finally {
      setPendingDevices((prev) => ({ ...prev, [device]: false }));
    }
  };

  const handleManualToggle = async (device, nextOn) => {
    const meta = ACTUATOR_META.find((a) => a.device === device);
    const onKey = meta?.onKey;
    const prevStatus = status;
    const stateStr = nextOn ? "on" : "off";

    setPendingDevices((prev) => ({ ...prev, [device]: true }));
    if (onKey && status) {
      setStatus((prev) => (prev ? { ...prev, [onKey]: nextOn } : prev));
    }

    try {
      const res = await sendCommand("/api/manual", { device, state: stateStr });
      if (!res.ok) {
        setStatus(prevStatus);
        showToast(res.message || "Pilih mode MANUAL terlebih dahulu", "error");
        await fetchStatus();
        return;
      }
      showToast(
        `${meta?.title || device} ${stateStr.toUpperCase()}`,
        "success"
      );
      await fetchStatus();
    } catch (err) {
      setStatus(prevStatus);
      showToast(err.message || "Perintah gagal dikirim", "error");
      await fetchStatus();
    } finally {
      setPendingDevices((prev) => ({ ...prev, [device]: false }));
    }
  };

  // Derived metrics
  const d = status || {};
  const activeActuators = ACTUATOR_META.filter((a) => Boolean(d[a.onKey])).length;
  const autoActuators = ACTUATOR_META.filter((a) => Boolean(d[a.autoKey])).length;

  const phStatusText = !d.phValid
    ? d.phMeasuring
      ? "Mengukur"
      : "Menunggu"
    : !d.phInRange
    ? "Di luar rentang"
    : d.phStable
    ? "Stabil"
    : "Tidak stabil";

  const phStatusTone = !d.phValid
    ? "neutral"
    : d.phInRange && d.phStable
    ? "good"
    : "warn";

  const tempBadge = !d.dhtValid
    ? "Menunggu DHT22"
    : d.temperature > 32
    ? "Suhu tinggi"
    : d.temperature < 22
    ? "Sejuk"
    : "Ideal";

  const tempTone = !d.dhtValid
    ? "neutral"
    : d.temperature > 32
    ? "warn"
    : "good";

  const soilBadge =
    d.soilPercent === undefined || d.soilPercent === null
      ? "Menunggu"
      : d.soilPercent < 35
      ? "Tanah kering"
      : d.soilPercent > 75
      ? "Sangat lembap"
      : "Lembap optimal";

  const soilTone =
    d.soilPercent === undefined || d.soilPercent === null
      ? "neutral"
      : d.soilPercent < 35
      ? "warn"
      : "good";

  const connectionBadge = {
    connecting: {
      label: "Menghubungkan...",
      dot: "bg-amber-400 animate-pulse",
      border: "border-amber-500/25 text-amber-200/80",
    },
    online: {
      label: "ESP32 Terhubung",
      dot: "bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse",
      border: "border-emerald-500/30 text-emerald-200",
    },
    waiting: {
      label: "Menunggu ESP32...",
      dot: "bg-amber-400 animate-pulse",
      border: "border-amber-500/30 text-amber-200",
    },
    error: {
      label: "ESP32 Terputus",
      dot: "bg-rose-400",
      border: "border-rose-500/30 text-rose-200",
    },
  }[connectionState];

  const showSensor = sectionFilter === "all" || sectionFilter === "sensor";
  const showFuzzy = sectionFilter === "all" || sectionFilter === "fuzzy";
  const showActuator = sectionFilter === "all" || sectionFilter === "actuator";
  const showChart = sectionFilter === "all" || sectionFilter === "chart";

  return (
    <div className="greenhouse-backdrop min-h-screen">
      {/* Top Navbar (scrolls naturally, non-sticky) */}
      <header className="relative border-b border-emerald-500/12 bg-[#060d09]/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-br from-emerald-400 to-green-600 text-emerald-950 shadow-[0_0_20px_rgba(52,211,153,0.28)]">
              <Sprout className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.3} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-400/90">
                  IoT Greenhouse
                </span>
              </div>
              <h1 className="text-base font-bold tracking-tight text-white sm:text-xl">
                Smart Farming
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {d.updatedAt && (
              <span className="hidden text-xs text-emerald-100/45 md:inline tabular-nums">
                Update {formatTime(d.updatedAt)}
              </span>
            )}

            <div
              className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-full border bg-black/35 px-2.5 sm:px-3.5 py-1 sm:py-1.5 text-[11px] sm:text-xs font-medium backdrop-blur-md transition-colors duration-300 ${connectionBadge.border}`}
            >
              <span className={`h-2 w-2 rounded-full ${connectionBadge.dot}`} />
              <span>{connectionBadge.label}</span>
            </div>

            <Link
              href="/riset"
              className="group relative inline-flex items-center gap-1.5 overflow-hidden rounded-full border border-emerald-400/35 bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-emerald-500/20 px-3 py-1 sm:px-3.5 sm:py-1.5 text-[11px] sm:text-xs font-semibold text-emerald-200 shadow-[0_0_20px_-4px_rgba(52,211,153,0.4)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-300/60 hover:from-emerald-500/30 hover:to-teal-500/30 hover:text-white hover:shadow-[0_4px_24px_-2px_rgba(52,211,153,0.55)] active:scale-95"
            >
              <Microscope className="h-3.5 w-3.5 text-emerald-300 transition-transform duration-300 group-hover:scale-110" />
              <span className="hidden sm:inline">Sesi Riset</span>
              <span className="sm:hidden">Riset</span>
              <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-emerald-300/80 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <button
              type="button"
              onClick={handleManualRefresh}
              aria-label="Muat ulang data sensor"
              className="inline-flex h-8 w-8 sm:h-9 sm:w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-emerald-100/70 transition-all duration-200 hover:border-emerald-400/35 hover:bg-emerald-500/15 hover:text-emerald-200 active:scale-95"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-3.5 py-4 sm:px-6 sm:py-7 pb-16">
        {/* Hero Overview Banner */}
        <section className="glass-card animate-enter relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-7">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-green-400/10 blur-3xl" />

          <div className="relative z-10 flex flex-col gap-4 sm:gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
                <Cpu className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                ESP32 Control Center · Fuzzy Sugeno
              </div>
              <h2 className="mt-2.5 text-xl font-bold tracking-tight text-white sm:text-3xl">
                Greenhouse Dashboard
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-emerald-100/65">
                Monitoring lingkungan mikro dan kendali aktuator otomatis secara
                real-time melalui sinkronisasi Wi-Fi ESP32 & Supabase.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link
                  href="/riset"
                  className="group relative inline-flex w-full sm:w-auto items-center justify-between sm:justify-start gap-3 overflow-hidden rounded-xl sm:rounded-2xl bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-500 px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-bold text-emerald-950 shadow-[0_10px_30px_-6px_rgba(52,211,153,0.5)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-4px_rgba(52,211,153,0.65)] active:translate-y-0 active:scale-[0.98]"
                >
                  <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                  <span className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:rounded-xl bg-emerald-950/15 text-emerald-950 transition-transform duration-300 group-hover:scale-110">
                      <BarChart3 className="h-4 w-4" strokeWidth={2.4} />
                    </span>
                    <span className="relative flex flex-col text-left leading-tight">
                      <span>Masuk Sesi Riset Kangkung</span>
                      <span className="text-[10px] sm:text-[11px] font-medium text-emerald-950/75">
                        Smart Garden vs Konvensional · Uji Statistik
                      </span>
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2.5} />
                </Link>
              </div>
            </div>

            {/* Summary KPI Pills */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3.5 shrink-0">
              <div className="rounded-xl sm:rounded-2xl border border-white/10 bg-black/30 px-3 py-2.5 sm:px-4 sm:py-3.5 backdrop-blur-md">
                <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-emerald-100/55">
                  <Activity className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-emerald-400" />
                  <span>Aktuator</span>
                </div>
                <div className="mt-1 tabular-nums text-lg sm:text-xl font-bold text-white">
                  {activeActuators}
                  <span className="text-xs sm:text-sm font-normal text-emerald-100/45">
                    /4 Aktif
                  </span>
                </div>
              </div>

              <div className="rounded-xl sm:rounded-2xl border border-white/10 bg-black/30 px-3 py-2.5 sm:px-4 sm:py-3.5 backdrop-blur-md">
                <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-emerald-100/55">
                  <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-sky-400" />
                  <span>Mode Auto</span>
                </div>
                <div className="mt-1 tabular-nums text-lg sm:text-xl font-bold text-white">
                  {autoActuators}
                  <span className="text-xs sm:text-sm font-normal text-emerald-100/45">
                    /4 Auto
                  </span>
                </div>
              </div>

              <div className="rounded-xl sm:rounded-2xl border border-white/10 bg-black/30 px-3 py-2.5 sm:px-4 sm:py-3.5 backdrop-blur-md">
                <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-emerald-100/55">
                  <Timer className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-400" />
                  <span>Interval</span>
                </div>
                <div className="mt-1 text-lg sm:text-xl font-bold text-emerald-300">
                  2<span className="text-xs sm:text-sm font-normal text-emerald-100/45"> dtk</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Flexible Quick Filter Bar (great for mobile ergonomics) */}
        <nav
          aria-label="Filter tampilan bagian dashboard"
          className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
        >
          {[
            { id: "all", label: "Semua" },
            { id: "sensor", label: "Sensor (6)" },
            { id: "fuzzy", label: "Fuzzy (4)" },
            { id: "actuator", label: "Aktuator (4)" },
            { id: "chart", label: "Grafik" },
          ].map((tab) => {
            const active = sectionFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSectionFilter(tab.id)}
                className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  active
                    ? "border-emerald-400/45 bg-emerald-500/20 text-emerald-200 shadow-sm"
                    : "border-white/10 bg-black/25 text-emerald-100/55 hover:border-emerald-400/25 hover:text-emerald-100"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Connection warning banner if waiting or disconnected */}
        {connectionState === "waiting" && (
          <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200 animate-enter">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Menunggu data pertama dari ESP32. Pastikan perangkat terhubung ke
              Wi-Fi dan mengirim log ke Supabase.
            </span>
          </div>
        )}

        {/* Section 1: Monitoring Sensor */}
        {showSensor && (
          <>
            <div className="mt-6 sm:mt-8 mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Leaf className="h-4 w-4 text-emerald-400" />
                <h2 className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-emerald-100/70">
                  Monitoring Sensor Lingkungan
                </h2>
              </div>
              <span className="text-[11px] text-emerald-100/40">
                6 parameter
              </span>
            </div>

            <section className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3">
          <SensorCard
            delay={40}
            title="Suhu Udara"
            value={d.dhtValid ? fmt(d.temperature, 1) : "--"}
            unit="°C"
            icon={Thermometer}
            color="orange"
            badge={tempBadge}
            badgeTone={tempTone}
            progress={
              d.dhtValid && d.temperature !== undefined
                ? (d.temperature / 45) * 100
                : undefined
            }
            subtext={
              d.dhtValid ? "DHT22 aktif · GPIO 21" : "DHT22 belum terbaca"
            }
          />

          <SensorCard
            delay={80}
            title="Kelembapan Udara"
            value={d.dhtValid ? fmt(d.humidity, 1) : "--"}
            unit="%"
            icon={Droplet}
            color="sky"
            badge={d.dhtValid ? "DHT22 Aktif" : "Menunggu"}
            badgeTone={d.dhtValid ? "good" : "neutral"}
            progress={d.dhtValid ? d.humidity : undefined}
            subtext="Sensor kelembapan udara relatif (RH)"
          />

          <SensorCard
            delay={120}
            title="Kelembapan Tanah"
            value={fmt(d.soilPercent, 1)}
            unit="%"
            icon={Sprout}
            color="emerald"
            badge={soilBadge}
            badgeTone={soilTone}
            progress={
              d.soilPercent !== undefined && d.soilPercent !== null
                ? d.soilPercent
                : 0
            }
            subtext={
              d.soilADC !== undefined && d.soilADC !== null
                ? `ADC: ${d.soilADC} · pembacaan relatif`
                : "Menunggu pembacaan ADC tanah"
            }
          />

          <SensorCard
            delay={160}
            title="Intensitas Cahaya"
            value={d.ldrADC ?? "--"}
            unit="ADC"
            icon={Sun}
            color="amber"
            badge={
              d.ldrCalibrated
                ? `Cahaya ${fmt(d.lightPercent, 1)}%`
                : "Belum dikalibrasi"
            }
            badgeTone={d.ldrCalibrated ? "good" : "warn"}
            progress={d.ldrCalibrated ? d.lightPercent : undefined}
            subtext={
              d.ldrCalibrated
                ? `Cahaya relatif: ${fmt(d.lightPercent, 1)}% · rentang 0–4095`
                : "Kalibrasi ADC gelap/terang belum disetel"
            }
          />

          <SensorCard
            delay={200}
            title="Estimasi pH Tanah"
            value={d.phValid ? fmt(d.phValue, 2) : "--"}
            unit="pH"
            icon={FlaskConical}
            color="violet"
            badge={
              d.phValid
                ? d.phValue < 5.5
                  ? "Cenderung Asam"
                  : d.phValue > 6.8
                  ? "Cenderung Basa"
                  : "Rentang Ideal"
                : d.phMeasuring
                ? "Mengukur DMS"
                : "Menunggu"
            }
            badgeTone={
              !d.phValid
                ? "neutral"
                : d.phValue >= 5.5 && d.phValue <= 6.8
                ? "good"
                : "warn"
            }
            progress={
              d.phValid && d.phValue !== undefined
                ? ((d.phValue - 3) / 7) * 100
                : undefined
            }
            subtext={
              d.phValid
                ? `ADC median: ${fmt(d.phADC, 1)} · sebaran: ${fmt(d.phSpread, 1)} · ${d.phMilliVolts} mV`
                : d.phMeasuring
                ? "DMS aktif · stabilisasi 10 detik"
                : "Menunggu pembacaan DMS"
            }
          />

          <SensorCard
            delay={240}
            title="Status Kalibrasi pH"
            value={phStatusText}
            icon={ShieldCheck}
            color={phStatusTone === "good" ? "emerald" : "amber"}
            badge={d.phInRange ? "Dalam Rentang" : "Perlu Validasi"}
            badgeTone={phStatusTone}
            subtext={
              d.phInRange
                ? "Rentang kalibrasi buffer 4.01–9.18"
                : "Hasil di luar rentang kalibrasi perlu validasi tanah"
            }
          />
          </section>
          </>
        )}

        {/* Section 2: Output Fuzzy Sugeno */}
        {showFuzzy && (
          <>
            <div className="mt-6 sm:mt-8 mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gauge className="h-4 w-4 text-emerald-400" />
                <h2 className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-emerald-100/70">
                  Output Rekomendasi Fuzzy Sugeno
                </h2>
              </div>
              <span className="text-[11px] text-emerald-100/40">
                Real-time ESP32
              </span>
            </div>

            <section className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-4">
          <SensorCard
            delay={60}
            title="Output Fuzzy Pompa"
            value={fmt(d.pumpFuzzySeconds, 2)}
            unit="detik"
            icon={Waves}
            color="emerald"
            subtext="Durasi rekomendasi penyiraman Sugeno"
          />

          <SensorCard
            delay={100}
            title="Output Fuzzy Kipas"
            value={d.dhtValid ? fmt(d.fanFuzzySeconds, 2) : "--"}
            unit="detik"
            icon={Fan}
            color="sky"
            subtext="Durasi rekomendasi pendinginan Sugeno"
          />

          <SensorCard
            delay={140}
            title="Output Fuzzy Pompa pH"
            value={fmt(d.phPumpFuzzyGrams, 2)}
            unit="gram"
            icon={FlaskConical}
            color="violet"
            badge={
              d.phDosingLockout
                ? "Jeda 7 Hari"
                : d.phPumpAutoAvailable
                ? "AUTO Siap"
                : "AUTO Terkunci"
            }
            badgeTone={
              d.phDosingLockout
                ? "warn"
                : d.phPumpAutoAvailable
                ? "good"
                : "neutral"
            }
            subtext={
              status
                ? `pH rendah ${d.phLowConfirmCount ?? 0}/${d.phLowConfirmRequired ?? 0} sampel · total ${fmt(d.phTotalDolomiteGrams, 2)}/${fmt(d.phMaxDolomiteGrams, 1)} g`
                : "Estimasi massa per pulsa Sugeno"
            }
          />

          <SensorCard
            delay={180}
            title="Kebutuhan Lampu (Fuzzy)"
            value={
              d.lampFuzzyDemand === null || d.lampFuzzyDemand === undefined
                ? "--"
                : fmt(d.lampFuzzyDemand, 1)
            }
            unit="%"
            icon={Lightbulb}
            color="amber"
            progress={
              d.lampFuzzyDemand !== null && d.lampFuzzyDemand !== undefined
                ? d.lampFuzzyDemand
                : undefined
            }
            subtext={
              d.ldrCalibrated
                ? `Cahaya: ${fmt(d.lightPercent, 1)}% · ON ≥ 65%, OFF ≤ 35%`
                : "Kalibrasi LDR gelap/terang diperlukan"
            }
          />
        </section>
          </>
        )}

        {/* Section 3: Kontrol Aktuator */}
        {showActuator && (
          <>
            <div className="mt-6 sm:mt-8 mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-400" />
                <h2 className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-emerald-100/70">
                  Kontrol Aktuator
                </h2>
              </div>
              <span className="text-[11px] text-emerald-100/40">
                Auto & Manual
              </span>
            </div>

            <section className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">
          {ACTUATOR_META.map((item, idx) => (
            <ActuatorCard
              key={item.device}
              delay={60 + idx * 50}
              device={item.device}
              title={item.title}
              subtitle={item.subtitle}
              icon={item.icon}
              isOn={Boolean(d[item.onKey])}
              isAuto={
                d[item.autoKey] !== undefined
                  ? Boolean(d[item.autoKey])
                  : item.device === "pump" || item.device === "fan"
              }
              spinWhenOn={item.spinWhenOn}
              pending={Boolean(pendingDevices[item.device])}
              hint={
                (
                  d[item.autoKey] !== undefined
                    ? Boolean(d[item.autoKey])
                    : item.device === "pump" || item.device === "fan"
                )
                  ? item.autoHint
                  : item.manualHint
              }
              onModeChange={handleModeChange}
              onManualToggle={handleManualToggle}
            />
          ))}
        </section>
          </>
        )}

        {/* Section 4: Live Trend Chart */}
        {showChart && (
          <div className="mt-6 sm:mt-8">
            <SensorChart data={history} loading={historyLoading} />
          </div>
        )}

        {/* Footer */}
        <footer className="mt-12 border-t border-white/6 pt-6 text-center text-xs text-emerald-100/40">
          <p className="font-semibold tracking-wider text-emerald-100/55">
            SMART FARMING · ESP32 · FUZZY SUGENO
          </p>
          <p className="mt-1">
            Data diperbarui otomatis setiap 2 detik · Sinkronisasi real-time
            Supabase
          </p>
        </footer>
      </main>

      {/* Smooth Floating Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          toast.visible
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        } ${
          toast.tone === "error"
            ? "border-rose-500/35 bg-[#1d0f12]/95 text-rose-200"
            : "border-emerald-500/35 bg-[#0d2016]/95 text-emerald-100"
        }`}
      >
        {toast.tone === "error" ? (
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
        )}
        <span className="whitespace-nowrap">{toast.message}</span>
      </div>
    </div>
  );
}
