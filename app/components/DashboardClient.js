"use client";

import SensorCard from "./SensorCard";
import ActuatorCard from "./ActuatorCard";
import SensorChart from "./SensorChart";

export default function DashboardClient({ latest, history }) {
  const chartData = history.map((row) => ({
    time: new Date(row.created_at).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    suhu: row.temperature,
    kelembaban: row.humidity,
    soil: row.soil_moisture,
    ph: row.ph,
    cahaya: row.light,
  }));

  const noData = !latest;

  return (
    <main className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-green-400 text-xs font-bold tracking-widest uppercase mb-1">
              Smart Farming IoT
            </p>
            <h1 className="text-2xl font-bold">🌿 Dashboard Kangkung</h1>
            <p className="text-gray-500 text-sm mt-1">
              ESP32 Fuzzy Sugeno Monitoring
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <span
                className={`w-2 h-2 rounded-full inline-block ${noData ? "bg-red-400" : "bg-green-400 animate-pulse"}`}
              ></span>
              {noData ? "Menunggu data ESP32" : "Online"}
            </div>
            {latest && (
              <p className="text-xs text-gray-600 mt-1">
                Update:{" "}
                {new Date(latest.created_at).toLocaleTimeString("id-ID")}
              </p>
            )}
          </div>
        </div>

        {/* No Data Warning */}
        {noData && (
          <div className="rounded-2xl border border-yellow-500/40 bg-yellow-500/10 p-5 mb-8 text-yellow-400 text-sm">
            ⚠️ Belum ada data dari ESP32. Pastikan ESP32 sudah terhubung ke WiFi dan mengirim data ke Supabase.
          </div>
        )}

        {/* Sensor Cards */}
        <h2 className="text-gray-400 text-sm font-semibold uppercase tracking-widest mb-3">
          Data Sensor
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          <SensorCard
            title="Suhu"
            value={latest?.temperature?.toFixed(1)}
            unit="°C"
            icon="🌡️"
            color="orange"
            status={latest?.temperature > 30 ? "⚠️ Terlalu panas" : "Normal"}
          />
          <SensorCard
            title="Kelembaban"
            value={latest?.humidity?.toFixed(1)}
            unit="%"
            icon="💧"
            color="blue"
            status="Normal"
          />
          <SensorCard
            title="Soil Moisture"
            value={latest?.soil_moisture?.toFixed(1)}
            unit="%"
            icon="🌱"
            color="green"
            status={latest?.soil_moisture < 40 ? "⚠️ Perlu disiram" : "Cukup lembap"}
          />
          <SensorCard
            title="Cahaya"
            value={latest?.light?.toFixed(1)}
            unit="%"
            icon="☀️"
            color="yellow"
            status="Normal"
          />
          <SensorCard
            title="pH Tanah"
            value={latest?.ph_valid ? latest?.ph?.toFixed(2) : null}
            unit="pH"
            icon="🧪"
            color="purple"
            status={
              !latest?.ph_valid
                ? "Sensor belum valid"
                : latest?.ph < 5.5
                ? "⚠️ Terlalu asam"
                : latest?.ph > 6.5
                ? "⚠️ Terlalu basa"
                : "Optimal"
            }
          />
        </div>

        {/* Actuator Cards */}
        <h2 className="text-gray-400 text-sm font-semibold uppercase tracking-widest mb-3">
          Status Aktuator
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <ActuatorCard title="Kipas" icon="🌀" isOn={latest?.fan_on} mode="Auto" />
          <ActuatorCard title="Pompa Air" icon="💦" isOn={latest?.pump_on} mode="Auto" />
          <ActuatorCard title="Lampu" icon="💡" isOn={latest?.lamp_on} mode="Auto" />
          <ActuatorCard title="Pompa Dolomit" icon="⚗️" isOn={latest?.ph_pump_on} mode="Manual" />
        </div>

        {/* Chart */}
        {chartData.length > 0 ? (
          <SensorChart data={chartData} />
        ) : (
          <div className="rounded-2xl border border-gray-700 bg-gray-800/30 p-10 text-center text-gray-500">
            📊 Grafik akan muncul setelah ESP32 mengirim data
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-gray-700 text-xs mt-8">
          SmartFarm ESP32 · Fuzzy Sugeno · Kangkung Darat
        </p>
      </div>
    </main>
  );
}
