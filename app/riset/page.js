"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import QqPlotCanvas from "./components/QqPlotCanvas";

const PARAM_NAMES = {
  height: "Tinggi akhir (cm)",
  leaf_count: "Jumlah daun akhir",
  fresh_weight: "Bobot segar (g)",
};

const PARAM_ORDER = ["height", "leaf_count", "fresh_weight"];

function getLocalDateStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function f(v, d = 2) {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return "–";
  return Number(v).toFixed(d).replace(".", ",");
}

function num(val) {
  if (val === "" || val === null || val === undefined) return null;
  const parsed = Number(val);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatDateTime(iso) {
  if (!iso) return "–";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString("id-ID", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

async function api(path, opts = {}) {
  const res = await fetch(path, { cache: "no-store", ...opts });
  if (!res.ok) {
    let detail = `Permintaan gagal (${res.status})`;
    try {
      const errJson = await res.json();
      if (errJson?.detail) detail = errJson.detail;
    } catch {
      // ignore non-JSON body
    }
    throw new Error(detail);
  }
  return res.json();
}

async function post(path, data) {
  return api(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export default function RisetPage() {
  const shellRef = useRef(null);
  const chartsRef = useRef({});
  const sensorCanvasRef = useRef(null);
  const growthCanvasRef = useRef(null);

  const [activeTab, setActiveTab] = useState("monitoring");
  const [chartReady, setChartReady] = useState(
    () => typeof window !== "undefined" && Boolean(window.Chart)
  );

  // Monitoring state
  const [latestSensor, setLatestSensor] = useState(null);
  const [sensorSeries, setSensorSeries] = useState([]);
  const [sensorHours, setSensorHours] = useState("24");
  const [monitoringError, setMonitoringError] = useState("");

  // Input Data state
  const [plants, setPlants] = useState([]);
  const [groupGrowthRows, setGroupGrowthRows] = useState([]);
  const [growthRows, setGrowthRows] = useState([]);
  const [statusMsgs, setStatusMsgs] = useState({});
  const [savingKey, setSavingKey] = useState("");

  // Form 1: Group growth
  const [ggGroup, setGgGroup] = useState("A");
  const [ggHst, setGgHst] = useState("3");
  const [ggHeight, setGgHeight] = useState("");
  const [ggLeaf, setGgLeaf] = useState("");
  const [ggN, setGgN] = useState("5");

  // Form 2: Individual growth
  const [indSample, setIndSample] = useState("");
  const [indHst, setIndHst] = useState("3");
  const [indHeight, setIndHeight] = useState("");
  const [indLeaf, setIndLeaf] = useState("");

  // Form 3: Harvest
  const [harvSample, setHarvSample] = useState("");
  const [harvWeight, setHarvWeight] = useState("");

  // Form 4: Observation
  const [obsGroup, setObsGroup] = useState("B");
  const [obsDate, setObsDate] = useState(() => getLocalDateStr());
  const [obsTemp, setObsTemp] = useState("");
  const [obsHum, setObsHum] = useState("");
  const [obsRain, setObsRain] = useState("");
  const [obsPest, setObsPest] = useState("");
  const [obsEvent, setObsEvent] = useState("");

  // Analisis state
  const [analysisRows, setAnalysisRows] = useState([]);
  const [growthSummary, setGrowthSummary] = useState([]);
  const [growthMetric, setGrowthMetric] = useState("h");
  const [qqData, setQqData] = useState([]);
  const [analysisError, setAnalysisError] = useState("");

  const getThemeColors = useCallback(() => {
    const el = shellRef.current || document.documentElement;
    const cs = getComputedStyle(el);
    return {
      a: cs.getPropertyValue("--a").trim() || "#2f7d4f",
      b: cs.getPropertyValue("--b").trim() || "#d9822b",
      text: cs.getPropertyValue("--text").trim() || "#1d2a20",
      muted: cs.getPropertyValue("--muted").trim() || "#6b7a6e",
      border: cs.getPropertyValue("--border").trim() || "#dde3dc",
    };
  }, []);

  const draw = useCallback((id, canvasEl, cfg) => {
    if (typeof window === "undefined" || !window.Chart || !canvasEl) return;
    if (chartsRef.current[id]) {
      chartsRef.current[id].destroy();
      delete chartsRef.current[id];
    }
    const ctx = canvasEl.getContext("2d");
    if (!ctx) return;
    chartsRef.current[id] = new window.Chart(ctx, cfg);
  }, []);

  const loadMonitoring = useCallback(
    async (hoursOverride) => {
      const h = hoursOverride ?? sensorHours;
      try {
        setMonitoringError("");
        const [latest, series] = await Promise.all([
          api("/api/sensor/latest"),
          api(`/api/sensor?hours=${encodeURIComponent(h)}`),
        ]);
        setLatestSensor(latest);
        setSensorSeries(Array.isArray(series) ? series : []);
      } catch (err) {
        setMonitoringError(err.message || "Gagal memuat data sensor.");
      }
    },
    [sensorHours]
  );

  const loadInputTab = useCallback(async () => {
    try {
      const [plantList, ggList, gList] = await Promise.all([
        api("/api/plants"),
        api("/api/group-growth"),
        api("/api/growth"),
      ]);
      const pArr = Array.isArray(plantList) ? plantList : [];
      setPlants(pArr);
      setGroupGrowthRows(Array.isArray(ggList) ? ggList : []);
      setGrowthRows(Array.isArray(gList) ? gList : []);

      // Preserve current dropdown selection; only default if empty or invalid
      if (pArr.length > 0) {
        setIndSample((prev) =>
          prev && pArr.some((p) => p.sample_code === prev)
            ? prev
            : pArr[0].sample_code
        );
        setHarvSample((prev) =>
          prev && pArr.some((p) => p.sample_code === prev)
            ? prev
            : pArr[0].sample_code
        );
      }
    } catch (err) {
      setStatusMsgs((prev) => ({
        ...prev,
        table: { text: `✗ ${err.message}`, error: true },
      }));
    }
  }, []);

  const loadAnalisisTab = useCallback(async () => {
    try {
      setAnalysisError("");
      const [anRows, sumRows, qqRows] = await Promise.all([
        api("/api/analysis"),
        api("/api/growth/summary"),
        api("/api/qq"),
      ]);
      setAnalysisRows(Array.isArray(anRows) ? anRows : []);
      setGrowthSummary(Array.isArray(sumRows) ? sumRows : []);
      setQqData(Array.isArray(qqRows) ? qqRows : []);
    } catch (err) {
      setAnalysisError(err.message || "Gagal memuat analisis.");
    }
  }, []);

  // Initial load & 15s auto-refresh while Monitoring tab is active
  useEffect(() => {
    if (activeTab === "monitoring") {
      void loadMonitoring();
      const id = setInterval(() => {
        void loadMonitoring();
      }, 15000);
      return () => clearInterval(id);
    }
    if (activeTab === "input") {
      void loadInputTab();
    }
    if (activeTab === "analisis") {
      void loadAnalisisTab();
    }
  }, [activeTab, loadMonitoring, loadInputTab, loadAnalisisTab]);

  // Draw Sensor Chart when data or Chart.js ready
  useEffect(() => {
    if (!chartReady || activeTab !== "monitoring" || !sensorCanvasRef.current) {
      return;
    }
    const colors = getThemeColors();
    const labels = sensorSeries.map((r) =>
      r.recorded_at ? String(r.recorded_at).slice(5, 16).replace("T", " ") : ""
    );

    draw("sensorChart", sensorCanvasRef.current, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Suhu (°C)",
            data: sensorSeries.map((r) => r.air_temp_c),
            borderColor: colors.b,
            backgroundColor: colors.b,
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.2,
            spanGaps: true,
          },
          {
            label: "RH udara (%)",
            data: sensorSeries.map((r) => r.air_humidity_pct),
            borderColor: "#4a90d9",
            backgroundColor: "#4a90d9",
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.2,
            spanGaps: true,
          },
          {
            label: "Tanah (%)",
            data: sensorSeries.map((r) => r.soil_moisture_pct),
            borderColor: colors.a,
            backgroundColor: colors.a,
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.2,
            spanGaps: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { labels: { color: colors.text } },
        },
        scales: {
          x: {
            ticks: { color: colors.muted, maxTicksLimit: 8 },
            grid: { color: colors.border },
          },
          y: {
            ticks: { color: colors.muted },
            grid: { color: colors.border },
          },
        },
      },
    });
  }, [chartReady, activeTab, sensorSeries, draw, getThemeColors]);

  // Draw Growth Pattern Chart when data or metric changes
  useEffect(() => {
    if (!chartReady || activeTab !== "analisis" || !growthCanvasRef.current) {
      return;
    }
    const colors = getThemeColors();
    const hsts = Array.from(new Set(growthSummary.map((r) => r.hst))).sort(
      (x, y) => x - y
    );

    const byGrpHst = new Map();
    for (const row of growthSummary) {
      byGrpHst.set(`${row.grp}::${row.hst}`, row);
    }

    const meanKey = growthMetric === "h" ? "h_mean" : "l_mean";
    const sdKey = growthMetric === "h" ? "h_sd" : "l_sd";

    const buildGroupDatasets = (grp, labelPrefix, color) => {
      const means = hsts.map((h) => byGrpHst.get(`${grp}::${h}`)?.[meanKey] ?? null);
      const uppers = hsts.map((h) => {
        const r = byGrpHst.get(`${grp}::${h}`);
        if (!r || r[meanKey] == null || r[sdKey] == null) return null;
        return r[meanKey] + r[sdKey];
      });
      const lowers = hsts.map((h) => {
        const r = byGrpHst.get(`${grp}::${h}`);
        if (!r || r[meanKey] == null || r[sdKey] == null) return null;
        return Math.max(0, r[meanKey] - r[sdKey]);
      });

      return [
        {
          label: `${labelPrefix} (Rata-rata)`,
          data: means,
          borderColor: color,
          backgroundColor: color,
          borderWidth: 2.5,
          tension: 0.2,
          pointRadius: 3,
          spanGaps: true,
        },
        {
          label: `${labelPrefix} (+SD)`,
          data: uppers,
          borderColor: color,
          borderDash: [4, 4],
          borderWidth: 1,
          pointRadius: 0,
          tension: 0.2,
          spanGaps: true,
        },
        {
          label: `${labelPrefix} (−SD)`,
          data: lowers,
          borderColor: color,
          borderDash: [4, 4],
          borderWidth: 1,
          pointRadius: 0,
          tension: 0.2,
          spanGaps: true,
        },
      ];
    };

    draw("growthChart", growthCanvasRef.current, {
      type: "line",
      data: {
        labels: hsts,
        datasets: [
          ...buildGroupDatasets("A", "Kelompok A", colors.a),
          ...buildGroupDatasets("B", "Kelompok B", colors.b),
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            labels: {
              color: colors.text,
              filter: (item) => !item.text.includes("SD)"),
            },
          },
        },
        scales: {
          x: {
            title: { display: true, text: "HST", color: colors.text },
            ticks: { color: colors.muted },
            grid: { color: colors.border },
          },
          y: {
            beginAtZero: true,
            ticks: { color: colors.muted },
            grid: { color: colors.border },
          },
        },
      },
    });
  }, [chartReady, activeTab, growthSummary, growthMetric, draw, getThemeColors]);

  // Cleanup Chart.js instances on unmount
  useEffect(() => {
    const charts = chartsRef.current;
    return () => {
      Object.values(charts).forEach((c) => c?.destroy?.());
    };
  }, []);

  const save = async (key, successMsg, fn, reloadFn) => {
    setSavingKey(key);
    setStatusMsgs((prev) => ({ ...prev, [key]: null }));
    try {
      await fn();
      setStatusMsgs((prev) => ({
        ...prev,
        [key]: { text: successMsg || "✓ Tersimpan", error: false },
      }));
      if (reloadFn) await reloadFn();
    } catch (err) {
      setStatusMsgs((prev) => ({
        ...prev,
        [key]: { text: `✗ ${err.message}`, error: true },
      }));
    } finally {
      setSavingKey("");
    }
  };

  const handleDeleteGroupGrowth = async (grp, hst) => {
    if (!window.confirm(`Hapus ringkasan Kelompok ${grp} HST ${hst}?`)) return;
    try {
      await api(`/api/group-growth/${encodeURIComponent(grp)}/${hst}`, {
        method: "DELETE",
      });
      await loadInputTab();
    } catch (err) {
      window.alert(err.message);
    }
  };

  const handleDeleteGrowth = async (sampleCode, hst) => {
    if (!window.confirm(`Hapus data individu ${sampleCode} HST ${hst}?`)) return;
    try {
      await api(`/api/growth/${encodeURIComponent(sampleCode)}/${hst}`, {
        method: "DELETE",
      });
      await loadInputTab();
    } catch (err) {
      window.alert(err.message);
    }
  };

  const renderStatus = (key) => {
    const item = statusMsgs[key];
    if (!item) return null;
    return (
      <span className={`riset-status ${item.error ? "error" : ""}`}>
        {item.text}
      </span>
    );
  };

  const lightDisplay = latestSensor?.light_status
    ? latestSensor.light_status
    : latestSensor?.light_lux !== null && latestSensor?.light_lux !== undefined
    ? `${f(latestSensor.light_lux, 0)} lux`
    : "–";

  const analysisByParam = new Map(
    (analysisRows || []).map((row) => [row.parameter, row])
  );

  return (
    <div ref={shellRef}>
      <Script
        src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"
        strategy="afterInteractive"
        onLoad={() => setChartReady(true)}
      />

      <main className="riset-main">
        <header className="riset-header">
          <h1>🌱 Smart Garden Indoor vs Konvensional — Kangkung</h1>
          <Link href="/" className="riset-btn-secondary">
            ← Dashboard Utama
          </Link>
        </header>

        <nav className="riset-nav" aria-label="Navigasi Dashboard Penelitian">
          <button
            type="button"
            className={`riset-tab ${activeTab === "monitoring" ? "active" : ""}`}
            onClick={() => setActiveTab("monitoring")}
          >
            Monitoring
          </button>
          <button
            type="button"
            className={`riset-tab ${activeTab === "input" ? "active" : ""}`}
            onClick={() => setActiveTab("input")}
          >
            Input Data
          </button>
          <button
            type="button"
            className={`riset-tab ${activeTab === "analisis" ? "active" : ""}`}
            onClick={() => setActiveTab("analisis")}
          >
            Analisis
          </button>
        </nav>

        {/* TAB 1: MONITORING */}
        {activeTab === "monitoring" && (
          <section>
            <div className="riset-kpi-grid">
              <div className="riset-card" style={{ marginBottom: 0 }}>
                <div className="riset-kpi-label">Suhu udara</div>
                <div className="riset-kpi-value">
                  {f(latestSensor?.air_temp_c, 1)}{" "}
                  <span className="riset-muted">°C</span>
                </div>
              </div>
              <div className="riset-card" style={{ marginBottom: 0 }}>
                <div className="riset-kpi-label">Kelembapan udara</div>
                <div className="riset-kpi-value">
                  {f(latestSensor?.air_humidity_pct, 1)}{" "}
                  <span className="riset-muted">%</span>
                </div>
              </div>
              <div className="riset-card" style={{ marginBottom: 0 }}>
                <div className="riset-kpi-label">Kelembapan tanah</div>
                <div className="riset-kpi-value">
                  {f(latestSensor?.soil_moisture_pct, 1)}{" "}
                  <span className="riset-muted">%</span>
                </div>
              </div>
              <div className="riset-card" style={{ marginBottom: 0 }}>
                <div className="riset-kpi-label">Pencahayaan</div>
                <div className="riset-kpi-value" style={{ fontSize: "1.15rem" }}>
                  {lightDisplay}
                </div>
              </div>
            </div>

            <p className="riset-muted" style={{ marginBottom: 14 }}>
              {monitoringError
                ? `Gagal memuat sensor: ${monitoringError}`
                : latestSensor?.recorded_at
                ? `Pembacaan terakhir: ${formatDateTime(latestSensor.recorded_at)}`
                : "Belum ada data sensor."}
            </p>

            <div className="riset-card">
              <div className="riset-card-head">
                <h2>Riwayat sensor (Kelompok A)</h2>
                <select
                  className="riset-select-inline"
                  aria-label="Rentang waktu sensor"
                  value={sensorHours}
                  onChange={(e) => {
                    const nextH = e.target.value;
                    setSensorHours(nextH);
                    void loadMonitoring(nextH);
                  }}
                >
                  <option value="6">6 jam</option>
                  <option value="24">24 jam</option>
                  <option value="72">3 hari</option>
                  <option value="720">30 hari</option>
                </select>
              </div>
              <div className="riset-chart-box">
                <canvas ref={sensorCanvasRef} />
              </div>
              <div className="riset-links-row">
                <a className="riset-btn-secondary" href="/api/export/sensor.csv">
                  Unduh CSV sensor
                </a>
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: INPUT DATA */}
        {activeTab === "input" && (
          <section>
            {/* 1. Ringkasan per kelompok */}
            <div className="riset-card">
              <h2>Pengukuran pertumbuhan (ringkasan per kelompok)</h2>
              <p className="riset-muted" style={{ marginTop: 0, marginBottom: 12 }}>
                Catatan: jumlah 5 tanaman hanya acuan (boleh kurang jika ada yang
                mati).
              </p>
              <form
                className="riset-row"
                onSubmit={(e) => {
                  e.preventDefault();
                  void save(
                    "gg",
                    "✓ Tersimpan",
                    () =>
                      post("/api/group-growth", {
                        group_code: ggGroup,
                        hst: num(ggHst),
                        height_cm: num(ggHeight),
                        leaf_count: num(ggLeaf),
                        n_measured: num(ggN),
                      }),
                    loadInputTab
                  );
                }}
              >
                <div className="riset-field">
                  <label htmlFor="gg-group">Kelompok</label>
                  <select
                    id="gg-group"
                    value={ggGroup}
                    onChange={(e) => setGgGroup(e.target.value)}
                  >
                    <option value="A">A (Smart Garden)</option>
                    <option value="B">B (Konvensional)</option>
                  </select>
                </div>
                <div className="riset-field">
                  <label htmlFor="gg-hst">HST</label>
                  <input
                    id="gg-hst"
                    type="number"
                    min="0"
                    step="1"
                    value={ggHst}
                    onChange={(e) => setGgHst(e.target.value)}
                    required
                  />
                </div>
                <div className="riset-field">
                  <label htmlFor="gg-height">Tinggi (cm)</label>
                  <input
                    id="gg-height"
                    type="number"
                    min="0"
                    step="0.1"
                    value={ggHeight}
                    onChange={(e) => setGgHeight(e.target.value)}
                    required
                  />
                </div>
                <div className="riset-field">
                  <label htmlFor="gg-leaf">Jumlah daun</label>
                  <input
                    id="gg-leaf"
                    type="number"
                    min="0"
                    step="0.1"
                    value={ggLeaf}
                    onChange={(e) => setGgLeaf(e.target.value)}
                    required
                  />
                </div>
                <div className="riset-field">
                  <label htmlFor="gg-n">Tanaman diukur</label>
                  <input
                    id="gg-n"
                    type="number"
                    min="1"
                    step="1"
                    value={ggN}
                    onChange={(e) => setGgN(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    className="riset-btn"
                    disabled={savingKey === "gg"}
                  >
                    {savingKey === "gg" ? "Menyimpan..." : "Simpan"}
                  </button>
                  {renderStatus("gg")}
                </div>
              </form>
            </div>

            {/* 2. Data individu per tanaman (opsional) */}
            <details className="riset-details">
              <summary>
                Data individu per tanaman (opsional — hanya jika ingin uji
                statistik tinggi dan daun)
              </summary>
              <form
                className="riset-row"
                onSubmit={(e) => {
                  e.preventDefault();
                  void save(
                    "ind",
                    "✓ Tersimpan",
                    () =>
                      post("/api/growth", {
                        sample_code: indSample,
                        hst: num(indHst),
                        height_cm: num(indHeight),
                        leaf_count: num(indLeaf),
                      }),
                    loadInputTab
                  );
                }}
              >
                <div className="riset-field">
                  <label htmlFor="ind-sample">Kode sampel</label>
                  <select
                    id="ind-sample"
                    value={indSample}
                    onChange={(e) => setIndSample(e.target.value)}
                  >
                    {plants.map((p) => (
                      <option key={p.sample_code} value={p.sample_code}>
                        {p.sample_code} (Kelompok {p.grp})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="riset-field">
                  <label htmlFor="ind-hst">HST</label>
                  <input
                    id="ind-hst"
                    type="number"
                    min="0"
                    step="1"
                    value={indHst}
                    onChange={(e) => setIndHst(e.target.value)}
                    required
                  />
                </div>
                <div className="riset-field">
                  <label htmlFor="ind-height">Tinggi (cm)</label>
                  <input
                    id="ind-height"
                    type="number"
                    min="0"
                    step="0.1"
                    value={indHeight}
                    onChange={(e) => setIndHeight(e.target.value)}
                    required
                  />
                </div>
                <div className="riset-field">
                  <label htmlFor="ind-leaf">Jumlah daun</label>
                  <input
                    id="ind-leaf"
                    type="number"
                    min="0"
                    step="1"
                    value={indLeaf}
                    onChange={(e) => setIndLeaf(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    className="riset-btn"
                    disabled={savingKey === "ind"}
                  >
                    {savingKey === "ind" ? "Menyimpan..." : "Simpan"}
                  </button>
                  {renderStatus("ind")}
                </div>
              </form>
            </details>

            {/* 3. Bobot segar saat panen */}
            <div className="riset-card">
              <h2>Bobot segar saat panen</h2>
              <form
                className="riset-row"
                onSubmit={(e) => {
                  e.preventDefault();
                  void save(
                    "harv",
                    "✓ Tersimpan",
                    () =>
                      post("/api/harvest", {
                        sample_code: harvSample,
                        fresh_weight_g: num(harvWeight),
                      }),
                    loadInputTab
                  );
                }}
              >
                <div className="riset-field">
                  <label htmlFor="harv-sample">Kode sampel</label>
                  <select
                    id="harv-sample"
                    value={harvSample}
                    onChange={(e) => setHarvSample(e.target.value)}
                  >
                    {plants.map((p) => (
                      <option key={p.sample_code} value={p.sample_code}>
                        {p.sample_code} (Kelompok {p.grp})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="riset-field">
                  <label htmlFor="harv-weight">Bobot (g)</label>
                  <input
                    id="harv-weight"
                    type="number"
                    min="0"
                    step="0.1"
                    value={harvWeight}
                    onChange={(e) => setHarvWeight(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    className="riset-btn"
                    disabled={savingKey === "harv"}
                  >
                    {savingKey === "harv" ? "Menyimpan..." : "Simpan"}
                  </button>
                  {renderStatus("harv")}
                </div>
              </form>
            </div>

            {/* 4. Lembar observasi */}
            <div className="riset-card">
              <h2>Lembar observasi</h2>
              <form
                className="riset-row"
                onSubmit={(e) => {
                  e.preventDefault();
                  void save(
                    "obs",
                    "✓ Tersimpan",
                    () =>
                      post("/api/observations", {
                        group_code: obsGroup,
                        observed_date: obsDate,
                        air_temp_c: num(obsTemp),
                        air_humidity_pct: num(obsHum),
                        rainfall_mm: num(obsRain),
                        pest_notes: obsPest || null,
                        event_notes: obsEvent || null,
                      }),
                    loadInputTab
                  );
                }}
              >
                <div className="riset-field">
                  <label htmlFor="obs-group">Kelompok</label>
                  <select
                    id="obs-group"
                    value={obsGroup}
                    onChange={(e) => setObsGroup(e.target.value)}
                  >
                    <option value="A">A (Smart Garden)</option>
                    <option value="B">B (Konvensional)</option>
                  </select>
                </div>
                <div className="riset-field">
                  <label htmlFor="obs-date">Tanggal</label>
                  <input
                    id="obs-date"
                    type="date"
                    value={obsDate}
                    onChange={(e) => setObsDate(e.target.value)}
                    required
                  />
                </div>
                <div className="riset-field">
                  <label htmlFor="obs-temp">Suhu (°C)</label>
                  <input
                    id="obs-temp"
                    type="number"
                    step="0.1"
                    value={obsTemp}
                    onChange={(e) => setObsTemp(e.target.value)}
                  />
                </div>
                <div className="riset-field">
                  <label htmlFor="obs-hum">Kelembapan udara (%)</label>
                  <input
                    id="obs-hum"
                    type="number"
                    min="0"
                    step="0.1"
                    value={obsHum}
                    onChange={(e) => setObsHum(e.target.value)}
                  />
                </div>
                <div className="riset-field">
                  <label htmlFor="obs-rain">Curah hujan (mm)</label>
                  <input
                    id="obs-rain"
                    type="number"
                    min="0"
                    step="0.1"
                    value={obsRain}
                    onChange={(e) => setObsRain(e.target.value)}
                  />
                </div>
                <div className="riset-field">
                  <label htmlFor="obs-pest">Hama</label>
                  <input
                    id="obs-pest"
                    type="text"
                    value={obsPest}
                    onChange={(e) => setObsPest(e.target.value)}
                    placeholder="Opsional"
                  />
                </div>
                <div className="riset-field">
                  <label htmlFor="obs-event">Kejadian khusus/gangguan</label>
                  <input
                    id="obs-event"
                    type="text"
                    value={obsEvent}
                    onChange={(e) => setObsEvent(e.target.value)}
                    placeholder="Opsional"
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    className="riset-btn"
                    disabled={savingKey === "obs"}
                  >
                    {savingKey === "obs" ? "Menyimpan..." : "Simpan"}
                  </button>
                  {renderStatus("obs")}
                </div>
              </form>
            </div>

            {/* 5. Tabel data terbaru */}
            <div className="riset-card">
              <h2>Data ringkasan terbaru</h2>
              {renderStatus("table")}
              <div className="riset-table-wrap">
                <table className="riset-table">
                  <thead>
                    <tr>
                      <th>Kelompok</th>
                      <th>HST</th>
                      <th>Tinggi</th>
                      <th>Daun</th>
                      <th>n</th>
                      <th>Waktu</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupGrowthRows.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="riset-muted">
                          Belum ada data ringkasan pertumbuhan.
                        </td>
                      </tr>
                    ) : (
                      groupGrowthRows.slice(0, 20).map((row) => (
                        <tr key={`${row.grp}-${row.hst}`}>
                          <td
                            className={
                              row.grp === "A"
                                ? "riset-badge-a"
                                : "riset-badge-b"
                            }
                          >
                            {row.grp}
                          </td>
                          <td>{row.hst}</td>
                          <td>{f(row.height_cm, 1)} cm</td>
                          <td>{f(row.leaf_count, 1)}</td>
                          <td>{row.n_measured}</td>
                          <td>{formatDateTime(row.measured_at)}</td>
                          <td>
                            <button
                              type="button"
                              className="riset-btn-danger"
                              onClick={() =>
                                handleDeleteGroupGrowth(row.grp, row.hst)
                              }
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="riset-links-row">
                <a
                  className="riset-btn-secondary"
                  href="/api/export/growth_group.csv"
                >
                  Unduh growth_group.csv
                </a>
                <a className="riset-btn-secondary" href="/api/export/growth.csv">
                  Unduh growth.csv
                </a>
                <a
                  className="riset-btn-secondary"
                  href="/api/export/harvest.csv"
                >
                  Unduh harvest.csv
                </a>
                <a
                  className="riset-btn-secondary"
                  href="/api/export/observations.csv"
                >
                  Unduh observations.csv
                </a>
              </div>
            </div>

            <details className="riset-details">
              <summary>Data individu terbaru</summary>
              <div className="riset-table-wrap">
                <table className="riset-table">
                  <thead>
                    <tr>
                      <th>Kelompok</th>
                      <th>Sampel</th>
                      <th>HST</th>
                      <th>Tinggi</th>
                      <th>Daun</th>
                      <th>Waktu</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {growthRows.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="riset-muted">
                          Belum ada data individu.
                        </td>
                      </tr>
                    ) : (
                      growthRows.slice(0, 15).map((row) => (
                        <tr key={`${row.sample_code}-${row.hst}`}>
                          <td
                            className={
                              row.grp === "A"
                                ? "riset-badge-a"
                                : "riset-badge-b"
                            }
                          >
                            {row.grp}
                          </td>
                          <td>{row.sample_code}</td>
                          <td>{row.hst}</td>
                          <td>{f(row.height_cm, 1)} cm</td>
                          <td>{row.leaf_count}</td>
                          <td>{formatDateTime(row.measured_at)}</td>
                          <td>
                            <button
                              type="button"
                              className="riset-btn-danger"
                              onClick={() =>
                                handleDeleteGrowth(row.sample_code, row.hst)
                              }
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </details>
          </section>
        )}

        {/* TAB 3: ANALISIS */}
        {activeTab === "analisis" && (
          <section>
            <div className="riset-card">
              <div className="riset-card-head">
                <div>
                  <h2>Analisis Statistik A vs B</h2>
                  <p className="riset-muted" style={{ margin: 0 }}>
                    Uji dipilih sesuai subbab 2.4.7 (Shapiro-Wilk, Levene →
                    t-Test / Welch / Mann-Whitney, α = 0,05). Tinjau hasil dan
                    verifikasi dengan Excel.
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    className="riset-btn"
                    disabled={savingKey === "analysis"}
                    onClick={() =>
                      void save(
                        "analysis",
                        "✓ Selesai",
                        () => post("/api/analysis/run", {}),
                        loadAnalisisTab
                      )
                    }
                  >
                    {savingKey === "analysis"
                      ? "Menghitung..."
                      : "Hitung analisis"}
                  </button>
                  {renderStatus("analysis")}
                </div>
              </div>

              {analysisError && (
                <p className="riset-status error" style={{ marginLeft: 0 }}>
                  {analysisError}
                </p>
              )}

              <div className="riset-table-wrap">
                <table className="riset-table">
                  <thead>
                    <tr>
                      <th>Parameter</th>
                      <th>A (rata-rata ± SD)</th>
                      <th>B (rata-rata ± SD)</th>
                      <th>Selisih (A − B)</th>
                      <th>Shapiro p A/B</th>
                      <th>Levene p</th>
                      <th>Uji</th>
                      <th>p</th>
                      <th>Efek</th>
                      <th>Kesimpulan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysisRows.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="riset-muted">
                          Belum ada hasil. Klik &apos;Hitung analisis&apos;.
                        </td>
                      </tr>
                    ) : (
                      PARAM_ORDER.map((param) => {
                        const row = analysisByParam.get(param);
                        if (!row) {
                          return (
                            <tr key={param}>
                              <td>{PARAM_NAMES[param]}</td>
                              <td colSpan={9} className="riset-muted">
                                Belum dapat diuji (butuh data individu minimal 2
                                tanaman per kelompok)
                              </td>
                            </tr>
                          );
                        }
                        const diffSign = row.diff > 0 ? "+" : "";
                        const pctSign = row.diff_pct > 0 ? "+" : "";
                        return (
                          <tr key={param}>
                            <td>{PARAM_NAMES[param]}</td>
                            <td>
                              {f(row.mean_a, 2)} ± {f(row.sd_a, 2)}
                            </td>
                            <td>
                              {f(row.mean_b, 2)} ± {f(row.sd_b, 2)}
                            </td>
                            <td>
                              {diffSign}
                              {f(row.diff, 2)} (
                              {row.diff_pct !== null &&
                              row.diff_pct !== undefined
                                ? `${pctSign}${f(row.diff_pct, 1)}%`
                                : "–"}
                              )
                            </td>
                            <td>
                              {f(row.shapiro_p_a, 3)} /{" "}
                              {f(row.shapiro_p_b, 3)}
                            </td>
                            <td>{f(row.levene_p, 3)}</td>
                            <td>{row.test_used}</td>
                            <td>{f(row.p_value, 4)}</td>
                            <td>
                              {row.effect_type} = {f(row.effect_size, 2)}
                            </td>
                            <td>
                              <strong>
                                {row.significant
                                  ? "Signifikan"
                                  : "Tidak signifikan"}
                              </strong>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="riset-card">
              <div className="riset-card-head">
                <h2>Pola Pertumbuhan</h2>
                <select
                  className="riset-select-inline"
                  aria-label="Pilih parameter pertumbuhan"
                  value={growthMetric}
                  onChange={(e) => setGrowthMetric(e.target.value)}
                >
                  <option value="h">Tinggi tanaman (cm)</option>
                  <option value="l">Jumlah daun (helai)</option>
                </select>
              </div>
              <div className="riset-chart-box">
                <canvas ref={growthCanvasRef} />
              </div>
            </div>

            <div className="riset-card">
              <QqPlotCanvas qqData={qqData} />
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

