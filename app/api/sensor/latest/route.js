import { createSupabaseClient } from "../../../../lib/supabase";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function mapSensorLog(row) {
  if (!row) return null;
  const lightPct =
    row.light !== null && row.light !== undefined
      ? Number(row.light).toFixed(1)
      : null;
  let lightStatus = null;
  if (row.ldr_calibrated && lightPct !== null) {
    lightStatus = `${lightPct}% (${row.ldr_adc ?? "--"} ADC)`;
  } else if (row.ldr_adc !== null && row.ldr_adc !== undefined) {
    lightStatus = `${row.ldr_adc} ADC`;
  }
  return {
    air_temp_c: row.dht_valid === false ? null : row.temperature,
    air_humidity_pct: row.dht_valid === false ? null : row.humidity,
    soil_moisture_pct: row.soil_moisture,
    light_lux: row.light,
    light_status: lightStatus,
    recorded_at: row.created_at,
  };
}

export async function GET() {
  const supabase = createSupabaseClient();

  const [readingRes, logRes] = await Promise.all([
    supabase
      .from("sensor_readings")
      .select(
        "air_temp_c, air_humidity_pct, soil_moisture_pct, light_lux, light_status, recorded_at"
      )
      .order("recorded_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("sensor_logs")
      .select(
        "created_at, temperature, humidity, soil_moisture, light, ldr_adc, ldr_calibrated, dht_valid"
      )
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const reading = !readingRes.error ? readingRes.data : null;
  const log = !logRes.error ? mapSensorLog(logRes.data) : null;

  if (!reading && !log) {
    return NextResponse.json(null, { status: 200 });
  }

  if (reading && log) {
    const tReading = new Date(reading.recorded_at).getTime();
    const tLog = new Date(log.recorded_at).getTime();
    return NextResponse.json(tReading >= tLog ? reading : log, { status: 200 });
  }

  return NextResponse.json(reading || log, { status: 200 });
}

