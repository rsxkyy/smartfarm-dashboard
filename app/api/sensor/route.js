import { createSupabaseClient } from "../../../lib/supabase";
import {
  apiError,
  handleSupabaseError,
  parseOptionalNumber,
} from "../../../lib/researchApi";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const hoursRaw = searchParams.get("hours") ?? "24";
  const hours = Number(hoursRaw);

  if (!Number.isFinite(hours) || hours <= 0) {
    return apiError("Parameter hours harus berupa angka positif.", 400);
  }

  const sinceIso = new Date(Date.now() - hours * 3600 * 1000).toISOString();
  const supabase = createSupabaseClient();

  const [readingsRes, logsRes] = await Promise.all([
    supabase
      .from("sensor_readings")
      .select(
        "recorded_at, air_temp_c, air_humidity_pct, soil_moisture_pct, light_lux, light_status"
      )
      .gte("recorded_at", sinceIso)
      .order("recorded_at", { ascending: true })
      .limit(2000),
    supabase
      .from("sensor_logs")
      .select(
        "created_at, temperature, humidity, soil_moisture, light, ldr_adc, ldr_calibrated, dht_valid"
      )
      .gte("created_at", sinceIso)
      .order("created_at", { ascending: true })
      .limit(2000),
  ]);

  const readings = !readingsRes.error && readingsRes.data ? readingsRes.data : [];
  const logs =
    !logsRes.error && logsRes.data
      ? logsRes.data.map((row) => ({
          recorded_at: row.created_at,
          air_temp_c: row.dht_valid === false ? null : row.temperature,
          air_humidity_pct: row.dht_valid === false ? null : row.humidity,
          soil_moisture_pct: row.soil_moisture,
          light_lux: row.light,
          light_status: row.ldr_calibrated
            ? `${Number(row.light ?? 0).toFixed(1)}%`
            : row.ldr_adc !== null && row.ldr_adc !== undefined
            ? `${row.ldr_adc} ADC`
            : null,
        }))
      : [];

  const merged = [...readings, ...logs].sort(
    (a, b) => new Date(a.recorded_at) - new Date(b.recorded_at)
  );

  return NextResponse.json(merged, { status: 200 });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return apiError("Body JSON tidak valid.", 400);
  }

  const temp = parseOptionalNumber(body.air_temp_c, "Suhu udara");
  if (temp.error) return apiError(temp.error, 422);

  const hum = parseOptionalNumber(body.air_humidity_pct, "Kelembapan udara", {
    nonNegative: true,
  });
  if (hum.error) return apiError(hum.error, 422);

  const soil = parseOptionalNumber(body.soil_moisture_pct, "Kelembapan tanah", {
    nonNegative: true,
  });
  if (soil.error) return apiError(soil.error, 422);

  const lux = parseOptionalNumber(body.light_lux, "Intensitas cahaya", {
    nonNegative: true,
  });
  if (lux.error) return apiError(lux.error, 422);

  const supabase = createSupabaseClient();
  const payload = {
    air_temp_c: temp.value,
    air_humidity_pct: hum.value,
    soil_moisture_pct: soil.value,
    light_lux: lux.value,
    light_status:
      body.light_status !== undefined && body.light_status !== null
        ? String(body.light_status)
        : null,
    ...(body.recorded_at ? { recorded_at: body.recorded_at } : {}),
  };

  const { data, error } = await supabase
    .from("sensor_readings")
    .insert(payload)
    .select()
    .single();

  if (error) return handleSupabaseError(error, "Gagal menyimpan data sensor.");

  return NextResponse.json(data, { status: 201 });
}

