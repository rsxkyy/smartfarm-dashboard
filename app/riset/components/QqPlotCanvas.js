"use client";

import { useEffect, useRef } from "react";

const PARAM_LABELS = {
  height: "Tinggi akhir (cm)",
  leaf_count: "Jumlah daun akhir",
  fresh_weight: "Bobot segar (g)",
};

const PARAMS_ORDER = ["height", "leaf_count", "fresh_weight"];
const GROUPS_ORDER = ["A", "B"];

function niceTicks(minVal, maxVal, count = 5) {
  let lo = minVal;
  let hi = maxVal;
  if (lo === hi) {
    lo -= 1;
    hi += 1;
  }
  const pad = (hi - lo) * 0.1;
  lo -= pad;
  hi += pad;
  const ticks = [];
  for (let i = 0; i < count; i++) {
    ticks.push(lo + ((hi - lo) * i) / (count - 1));
  }
  return { lo, hi, ticks };
}

function fmtTick(v) {
  if (Math.abs(v) >= 100) return v.toFixed(0);
  if (Math.abs(v) >= 10) return v.toFixed(1);
  return v.toFixed(2);
}

export default function QqPlotCanvas({ qqData = [] }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const W = 1000;
      const H = 1260;
      const cellW = 500;
      const cellH = 420;
      const margin = { L: 62, R: 16, T: 34, B: 44 };

      // White background suitable for thesis / print
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);

      const lookup = new Map();
      for (const item of qqData || []) {
        lookup.set(`${item.parameter}::${item.group}`, item);
      }

      PARAMS_ORDER.forEach((param, rowIdx) => {
        GROUPS_ORDER.forEach((grp, colIdx) => {
          const ox = colIdx * cellW;
          const oy = rowIdx * cellH;
          const plotW = cellW - margin.L - margin.R;
          const plotH = cellH - margin.T - margin.B;
          const px0 = ox + margin.L;
          const py0 = oy + margin.T;

          const item = lookup.get(`${param}::${grp}`);
          const n = item?.n ?? 0;
          const label = PARAM_LABELS[param] || param;

          // Cell title
          ctx.fillStyle = "#111111";
          ctx.font = 'bold 14px "Times New Roman", Times, serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(
            `${label} – Kelompok ${grp} (n = ${n})`,
            ox + margin.L + plotW / 2,
            oy + 17
          );

          // Black plot frame
          ctx.strokeStyle = "#111111";
          ctx.lineWidth = 1.2;
          ctx.strokeRect(px0, py0, plotW, plotH);

          // Axis labels
          ctx.fillStyle = "#111111";
          ctx.font = '12px "Times New Roman", Times, serif';
          ctx.textAlign = "center";
          ctx.fillText(
            "Kuantil teoritis (normal)",
            px0 + plotW / 2,
            oy + cellH - 12
          );

          ctx.save();
          ctx.translate(ox + 15, py0 + plotH / 2);
          ctx.rotate(-Math.PI / 2);
          ctx.fillText("Nilai sampel", 0, 0);
          ctx.restore();

          if (!item || n < 3 || !item.x?.length || !item.y?.length) {
            ctx.fillStyle = "#555555";
            ctx.font = 'italic 13px "Times New Roman", Times, serif';
            ctx.textAlign = "center";
            ctx.fillText(
              "Data belum cukup (minimal 3 sampel)",
              px0 + plotW / 2,
              py0 + plotH / 2
            );
            return;
          }

          const minX = Math.min(...item.x);
          const maxX = Math.max(...item.x);
          const lineYStart = item.slope * minX + item.intercept;
          const lineYEnd = item.slope * maxX + item.intercept;
          const allY = [...item.y, lineYStart, lineYEnd];
          const minY = Math.min(...allY);
          const maxY = Math.max(...allY);

          const xScale = niceTicks(minX, maxX, 5);
          const yScale = niceTicks(minY, maxY, 5);

          const mapX = (xv) =>
            px0 + ((xv - xScale.lo) / (xScale.hi - xScale.lo)) * plotW;
          const mapY = (yv) =>
            py0 + plotH - ((yv - yScale.lo) / (yScale.hi - yScale.lo)) * plotH;

          // Subtle grid & 5 ticks X/Y
          ctx.font = '11px "Times New Roman", Times, serif';
          ctx.fillStyle = "#222222";

          xScale.ticks.forEach((tv) => {
            const sx = mapX(tv);
            ctx.strokeStyle = "#e5e7eb";
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(sx, py0);
            ctx.lineTo(sx, py0 + plotH);
            ctx.stroke();

            ctx.strokeStyle = "#111111";
            ctx.beginPath();
            ctx.moveTo(sx, py0 + plotH);
            ctx.lineTo(sx, py0 + plotH + 4);
            ctx.stroke();

            ctx.textAlign = "center";
            ctx.textBaseline = "top";
            ctx.fillText(fmtTick(tv), sx, py0 + plotH + 6);
          });

          yScale.ticks.forEach((tv) => {
            const sy = mapY(tv);
            ctx.strokeStyle = "#e5e7eb";
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(px0, sy);
            ctx.lineTo(px0 + plotW, sy);
            ctx.stroke();

            ctx.strokeStyle = "#111111";
            ctx.beginPath();
            ctx.moveTo(px0 - 4, sy);
            ctx.lineTo(px0, sy);
            ctx.stroke();

            ctx.textAlign = "right";
            ctx.textBaseline = "middle";
            ctx.fillText(fmtTick(tv), px0 - 7, sy);
          });

          // Dashed reference line y = slope * x + intercept
          ctx.save();
          ctx.strokeStyle = "#333333";
          ctx.lineWidth = 1.3;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(mapX(minX), mapY(lineYStart));
          ctx.lineTo(mapX(maxX), mapY(lineYEnd));
          ctx.stroke();
          ctx.restore();

          // Scatter points (A blue #1f4e9c, B red #c0392b, radius 4.5)
          ctx.fillStyle = grp === "A" ? "#1f4e9c" : "#c0392b";
          for (let i = 0; i < item.x.length; i++) {
            const sx = mapX(item.x[i]);
            const sy = mapY(item.y[i]);
            ctx.beginPath();
            ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
            ctx.fill();
          }

          // Top-left correlation text "r = 0.xxx"
          ctx.fillStyle = "#111111";
          ctx.font = 'bold 12px "Times New Roman", Times, serif';
          ctx.textAlign = "left";
          ctx.textBaseline = "top";
          ctx.fillText(`r = ${Number(item.r).toFixed(3)}`, px0 + 10, py0 + 8);
        });
      });
    } catch {
      // Q-Q plot failure must never break other charts
    }
  }, [qqData]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "qq_plot.png";
      a.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  };

  return (
    <div>
      <div className="riset-card-head">
        <div>
          <h3>Q-Q Plot Normalitas</h3>
          <p className="riset-muted" style={{ margin: 0 }}>
            Catatan: dengan n = 5 per kelompok, grafik ini hanya pelengkap
            Shapiro-Wilk.
          </p>
        </div>
        <button
          type="button"
          className="riset-btn-secondary"
          onClick={handleDownload}
        >
          Unduh gambar (PNG)
        </button>
      </div>
      <canvas
        ref={canvasRef}
        width={1000}
        height={1260}
        className="riset-qq-canvas"
      />
    </div>
  );
}

