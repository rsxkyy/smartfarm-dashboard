import { createSupabaseClient } from "../../../lib/supabase";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = createSupabaseClient();

  const { data, error } = await supabase
    .from("sensor_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (error || !data) {
    return NextResponse.json({ connected: false }, { status: 200 });
  }

  return NextResponse.json({
    connected: true,
    temperature: data.temperature,
    humidity: data.humidity,
    soilPercent: data.soil_moisture,
    soilADC: data.soil_adc,
    lightPercent: data.light,
    ldrADC: data.ldr_adc,
    ldrCalibrated: data.ldr_calibrated,
    phValue: data.ph,
    phADC: data.ph_adc,
    phSpread: data.ph_spread,
    phMilliVolts: data.ph_mv,
    phValid: data.ph_valid,
    phInRange: data.ph_in_range,
    phStable: data.ph_stable,
    phMeasuring: data.ph_measuring,
    pumpFuzzySeconds: data.pump_fuzzy_seconds,
    fanFuzzySeconds: data.fan_fuzzy_seconds,
    phPumpFuzzyGrams: data.ph_pump_fuzzy_grams,
    lampFuzzyDemand: data.lamp_fuzzy_demand,
    pumpOn: data.pump_on,
    fanOn: data.fan_on,
    phPumpOn: data.ph_pump_on,
    lampOn: data.lamp_on,
    pumpAuto: data.pump_auto,
    fanAuto: data.fan_auto,
    phPumpAuto: data.ph_pump_auto,
    lampAuto: data.lamp_auto,
    dhtValid: data.dht_valid,
    phPumpAutoAvailable: data.ph_pump_auto_available,
    phLowConfirmCount: data.ph_low_confirm_count,
    phLowConfirmRequired: data.ph_low_confirm_required,
    phTotalDolomiteGrams: data.ph_total_dolomite_grams,
    phMaxDolomiteGrams: data.ph_max_dolomite_grams,
    phDosingLockout: data.ph_dosing_lockout,
    updatedAt: data.created_at,
  });
}
