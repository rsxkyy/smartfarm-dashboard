import { createSupabaseClient } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const supabase = createSupabaseClient();
  const body = await request.formData();
  const device = body.get("device");
  const state = body.get("state");

  if (!device || !state) {
    return NextResponse.json({ ok: false, message: "Parameter tidak lengkap" }, { status: 400 });
  }

  const { error } = await supabase.from("commands").insert({
    device,
    action: "manual",
    value: state,
    executed: false,
  });

  if (error) {
    return NextResponse.json({ ok: false, message: "Gagal menyimpan perintah" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
