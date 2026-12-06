import { createSupabaseClient } from "../../../lib/supabase";
import {
  apiError,
  handleSupabaseError,
  parseOptionalNumber,
  validateGroup,
} from "../../../lib/researchApi";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("observations")
    .select(
      "id, grp, observed_date, air_temp_c, air_humidity_pct, rainfall_mm, pest_notes, event_notes, created_at"
    )
    .order("observed_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return handleSupabaseError(error, "Gagal memuat lembar observasi.");
  }

  return NextResponse.json(data || [], { status: 200 });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return apiError("Body JSON tidak valid.", 400);
  }

  const grp = String(body.group_code ?? body.grp ?? "").trim().toUpperCase();
  const grpErr = validateGroup(grp);
  if (grpErr) return apiError(grpErr, 422);

  const observedDate = String(body.observed_date || "").trim();
  if (!observedDate) {
    return apiError("Tanggal observasi wajib diisi.", 422);
  }

  const temp = parseOptionalNumber(body.air_temp_c, "Suhu udara (°C)");
  if (temp.error) return apiError(temp.error, 422);

  const hum = parseOptionalNumber(body.air_humidity_pct, "Kelembapan udara (%)", {
    nonNegative: true,
  });
  if (hum.error) return apiError(hum.error, 422);

  const rain = parseOptionalNumber(body.rainfall_mm, "Curah hujan (mm)", {
    nonNegative: true,
  });
  if (rain.error) return apiError(rain.error, 422);

  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("observations")
    .insert({
      grp,
      observed_date: observedDate,
      air_temp_c: temp.value,
      air_humidity_pct: hum.value,
      rainfall_mm: rain.value,
      pest_notes: body.pest_notes ? String(body.pest_notes).trim() : null,
      event_notes: body.event_notes ? String(body.event_notes).trim() : null,
    })
    .select()
    .single();

  if (error) {
    return handleSupabaseError(error, "Gagal menyimpan lembar observasi.");
  }

  return NextResponse.json(data, { status: 201 });
}

