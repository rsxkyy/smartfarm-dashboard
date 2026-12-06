import { createSupabaseClient } from "../../../../lib/supabase";
import {
  apiError,
  csvResponse,
  handleSupabaseError,
} from "../../../../lib/researchApi";

export const dynamic = "force-dynamic";

export async function GET(_request, { params }) {
  const { target } = await params;
  const supabase = createSupabaseClient();

  if (target === "sensor.csv") {
    const [readingsRes, logsRes] = await Promise.all([
      supabase
        .from("sensor_readings")
        .select(
          "recorded_at, air_temp_c, air_humidity_pct, soil_moisture_pct, light_lux, light_status"
        )
        .order("recorded_at", { ascending: true })
        .limit(5000),
      supabase
        .from("sensor_logs")
        .select(
          "created_at, temperature, humidity, soil_moisture, light, ldr_adc, ldr_calibrated, dht_valid"
        )
        .order("created_at", { ascending: true })
        .limit(5000),
    ]);

    const r1 =
      !readingsRes.error && readingsRes.data ? readingsRes.data : [];
    const r2 =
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
              : "",
          }))
        : [];

    const combined = [...r1, ...r2].sort(
      (a, b) => new Date(a.recorded_at) - new Date(b.recorded_at)
    );

    return csvResponse(
      "sensor.csv",
      [
        "recorded_at",
        "air_temp_c",
        "air_humidity_pct",
        "soil_moisture_pct",
        "light_lux",
        "light_status",
      ],
      combined
    );
  }

  if (target === "growth.csv") {
    const [growthRes, plantsRes] = await Promise.all([
      supabase
        .from("growth")
        .select("sample_code, hst, height_cm, leaf_count, measured_at")
        .order("hst", { ascending: true })
        .order("sample_code", { ascending: true }),
      supabase.from("plants").select("sample_code, grp"),
    ]);

    if (growthRes.error) return handleSupabaseError(growthRes.error);
    const grpMap = new Map(
      (plantsRes.data || []).map((p) => [p.sample_code, p.grp])
    );

    const rows = (growthRes.data || []).map((r) => ({
      grp: grpMap.get(r.sample_code) || r.sample_code?.[0] || "",
      ...r,
    }));

    return csvResponse(
      "growth.csv",
      ["grp", "sample_code", "hst", "height_cm", "leaf_count", "measured_at"],
      rows
    );
  }

  if (target === "growth_group.csv") {
    const { data, error } = await supabase
      .from("group_growth")
      .select("grp, hst, height_cm, leaf_count, n_measured, measured_at")
      .order("hst", { ascending: true })
      .order("grp", { ascending: true });

    if (error) return handleSupabaseError(error);
    return csvResponse(
      "growth_group.csv",
      ["grp", "hst", "height_cm", "leaf_count", "n_measured", "measured_at"],
      data || []
    );
  }

  if (target === "harvest.csv") {
    const [harvestRes, plantsRes] = await Promise.all([
      supabase
        .from("harvest")
        .select("sample_code, fresh_weight_g, harvested_at")
        .order("sample_code", { ascending: true }),
      supabase.from("plants").select("sample_code, grp"),
    ]);

    if (harvestRes.error) return handleSupabaseError(harvestRes.error);
    const grpMap = new Map(
      (plantsRes.data || []).map((p) => [p.sample_code, p.grp])
    );

    const rows = (harvestRes.data || []).map((r) => ({
      grp: grpMap.get(r.sample_code) || r.sample_code?.[0] || "",
      ...r,
    }));

    return csvResponse(
      "harvest.csv",
      ["grp", "sample_code", "fresh_weight_g", "harvested_at"],
      rows
    );
  }

  if (target === "observations.csv") {
    const { data, error } = await supabase
      .from("observations")
      .select(
        "grp, observed_date, air_temp_c, air_humidity_pct, rainfall_mm, pest_notes, event_notes, created_at"
      )
      .order("observed_date", { ascending: true });

    if (error) return handleSupabaseError(error);
    return csvResponse(
      "observations.csv",
      [
        "grp",
        "observed_date",
        "air_temp_c",
        "air_humidity_pct",
        "rainfall_mm",
        "pest_notes",
        "event_notes",
        "created_at",
      ],
      data || []
    );
  }

  return apiError("Target ekspor CSV tidak dikenal.", 404);
}

