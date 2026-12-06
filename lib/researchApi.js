import { NextResponse } from "next/server";

export function apiError(detail, status = 400) {
  return NextResponse.json({ detail }, { status });
}

export function handleSupabaseError(error, fallback = "Terjadi kesalahan basis data") {
  if (!error) return apiError(fallback, 500);
  const msg = error.message || "";
  if (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    msg.includes("Could not find the table") ||
    msg.includes("does not exist")
  ) {
    return apiError(
      "Tabel riset belum dibuat di Supabase. Jalankan file supabase/research_schema.sql di SQL Editor Supabase terlebih dahulu.",
      503
    );
  }
  return apiError(msg || fallback, 500);
}

export function parseNonNegNumber(val, fieldName, { required = true, integer = false } = {}) {
  if (val === null || val === undefined || val === "") {
    if (required) {
      return { error: `${fieldName} wajib diisi.` };
    }
    return { value: null };
  }
  const num = Number(val);
  if (!Number.isFinite(num)) {
    return { error: `${fieldName} harus berupa angka yang valid.` };
  }
  if (num < 0) {
    return { error: `${fieldName} tidak boleh bernilai negatif.` };
  }
  if (integer && !Number.isInteger(num)) {
    return { error: `${fieldName} harus berupa bilangan bulat.` };
  }
  return { value: num };
}

export function parseOptionalNumber(val, fieldName, { nonNegative = false } = {}) {
  if (val === null || val === undefined || val === "") {
    return { value: null };
  }
  const num = Number(val);
  if (!Number.isFinite(num)) {
    return { error: `${fieldName} harus berupa angka yang valid.` };
  }
  if (nonNegative && num < 0) {
    return { error: `${fieldName} tidak boleh bernilai negatif.` };
  }
  return { value: num };
}

export function validateGroup(grp) {
  if (grp !== "A" && grp !== "B") {
    return "Kelompok hanya boleh A atau B.";
  }
  return null;
}

export function csvEscape(val) {
  if (val === null || val === undefined) return "";
  const str = String(val);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function csvResponse(filename, headers, rows) {
  const lines = [
    headers.map(csvEscape).join(","),
    ...rows.map((row) => headers.map((h) => csvEscape(row[h])).join(",")),
  ];
  return new NextResponse(lines.join("\r\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

// Helper: extract latest HST value per plant for height and leaf_count
export function getLatestPlantMeasurements(growthRows, plantGroupMap) {
  const byPlant = new Map();
  for (const row of growthRows) {
    const prev = byPlant.get(row.sample_code);
    if (
      !prev ||
      row.hst > prev.hst ||
      (row.hst === prev.hst &&
        new Date(row.measured_at) > new Date(prev.measured_at))
    ) {
      byPlant.set(row.sample_code, row);
    }
  }

  const heightA = [];
  const heightB = [];
  const leafA = [];
  const leafB = [];

  for (const [sampleCode, row] of byPlant.entries()) {
    const grp = plantGroupMap.get(sampleCode) || sampleCode?.[0];
    if (grp === "A") {
      if (row.height_cm !== null && row.height_cm !== undefined) {
        heightA.push(Number(row.height_cm));
      }
      if (row.leaf_count !== null && row.leaf_count !== undefined) {
        leafA.push(Number(row.leaf_count));
      }
    } else if (grp === "B") {
      if (row.height_cm !== null && row.height_cm !== undefined) {
        heightB.push(Number(row.height_cm));
      }
      if (row.leaf_count !== null && row.leaf_count !== undefined) {
        leafB.push(Number(row.leaf_count));
      }
    }
  }

  return { heightA, heightB, leafA, leafB };
}

export function getHarvestMeasurements(harvestRows, plantGroupMap) {
  const freshA = [];
  const freshB = [];
  for (const row of harvestRows) {
    const grp = plantGroupMap.get(row.sample_code) || row.sample_code?.[0];
    if (row.fresh_weight_g === null || row.fresh_weight_g === undefined) continue;
    if (grp === "A") freshA.push(Number(row.fresh_weight_g));
    else if (grp === "B") freshB.push(Number(row.fresh_weight_g));
  }
  return { freshA, freshB };
}

