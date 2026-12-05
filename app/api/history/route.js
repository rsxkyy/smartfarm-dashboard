import { createSupabaseClient } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = createSupabaseClient();

    const { data, error } = await supabase
      .from("sensor_logs")
      .select(
        "created_at, temperature, humidity, soil_moisture, light, ph, ph_valid, dht_valid"
      )
      .order("created_at", { ascending: false })
      .limit(30);

    if (error || !data) {
      return NextResponse.json({ history: [] }, { status: 200 });
    }

    const history = [...data].reverse().map((row) => ({
      time: new Date(row.created_at).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      timestamp: row.created_at,
      suhu: row.dht_valid === false ? null : row.temperature,
      kelembaban: row.dht_valid === false ? null : row.humidity,
      soil: row.soil_moisture,
      cahaya: row.light,
      ph: row.ph_valid ? row.ph : null,
    }));

    return NextResponse.json({ history }, { status: 200 });
  } catch {
    return NextResponse.json({ history: [] }, { status: 200 });
  }
}

