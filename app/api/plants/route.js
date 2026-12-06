import { createSupabaseClient } from "../../../lib/supabase";
import { handleSupabaseError } from "../../../lib/researchApi";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const DEFAULT_PLANTS = [
  { sample_code: "A1", grp: "A" },
  { sample_code: "A2", grp: "A" },
  { sample_code: "A3", grp: "A" },
  { sample_code: "A4", grp: "A" },
  { sample_code: "A5", grp: "A" },
  { sample_code: "B1", grp: "B" },
  { sample_code: "B2", grp: "B" },
  { sample_code: "B3", grp: "B" },
  { sample_code: "B4", grp: "B" },
  { sample_code: "B5", grp: "B" },
];

export async function GET() {
  const supabase = createSupabaseClient();

  const { data, error } = await supabase
    .from("plants")
    .select("sample_code, grp")
    .order("grp", { ascending: true })
    .order("sample_code", { ascending: true });

  if (error) {
    return handleSupabaseError(error, "Gagal memuat daftar tanaman.");
  }

  if (!data || data.length === 0) {
    const seedRes = await supabase
      .from("plants")
      .upsert(DEFAULT_PLANTS, { onConflict: "sample_code" })
      .select("sample_code, grp")
      .order("grp", { ascending: true })
      .order("sample_code", { ascending: true });

    if (seedRes.error) {
      return handleSupabaseError(seedRes.error, "Gagal menginisialisasi tanaman.");
    }
    return NextResponse.json(seedRes.data || DEFAULT_PLANTS, { status: 200 });
  }

  return NextResponse.json(data, { status: 200 });
}

