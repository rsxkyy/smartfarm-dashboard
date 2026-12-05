import SensorCard from "./components/SensorCard";
import ActuatorCard from "./components/ActuatorCard";
import SensorChart from "./components/SensorChart";
import { sensorData, actuatorData, historyData } from "./data/dummyData";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-950 text-white p-6">
      {/* Header */}
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-green-400 text-xs font-bold tracking-widest uppercase mb-1">Smart Farming IoT</p>
            <h1 className="text-2xl font-bold">🌿 Dashboard Kangkung</h1>
            <p className="text-gray-500 text-sm mt-1">ESP32 Fuzzy Sugeno Monitoring</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <span className="w-2 h-2 rounded-full bg-green-400 inline-block animate-pulse"></span>
              Online
            </div>
            <p className="text-xs text-gray-600 mt-1">
              {new Date(sensorData.lastUpdated).toLocaleTimeString("id-ID")}
            </p>
          </div>
        </div>

        {/* Sensor Cards */}
        <h2 className="text-gray-400 text-sm font-semibold uppercase tracking-widest mb-3">Data Sensor</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          <SensorCard
            title="Suhu"
            value={sensorData.temperature}
            unit="°C"
            icon="🌡️"
            color="orange"
            status={sensorData.temperature > 30 ? "⚠️ Terlalu panas" : "Normal"}
          />
          <SensorCard
            title="Kelembaban"
            value={sensorData.humidity}
            unit="%"
            icon="💧"
            color="blue"
            status="Normal"
          />
          <SensorCard
            title="Soil Moisture"
            value={sensorData.soilMoisture}
            unit="%"
            icon="🌱"
            color="green"
            status={sensorData.soilMoisture < 40 ? "⚠️ Perlu disiram" : "Cukup lembap"}
          />
          <SensorCard
            title="Cahaya"
            value={sensorData.light}
            unit="%"
            icon="☀️"
            color="yellow"
            status="Normal"
          />
          <SensorCard
            title="pH Tanah"
            value={sensorData.ph}
            unit="pH"
            icon="🧪"
            color="purple"
            status={sensorData.ph < 5.5 ? "⚠️ Terlalu asam" : sensorData.ph > 6.5 ? "⚠️ Terlalu basa" : "Optimal"}
          />
        </div>

        {/* Actuator Cards */}
        <h2 className="text-gray-400 text-sm font-semibold uppercase tracking-widest mb-3">Status Aktuator</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <ActuatorCard title="Kipas" icon="🌀" isOn={actuatorData.fan} mode="Auto" />
          <ActuatorCard title="Pompa Air" icon="💦" isOn={actuatorData.pump} mode="Auto" />
          <ActuatorCard title="Lampu" icon="💡" isOn={actuatorData.lamp} mode="Auto" />
          <ActuatorCard title="Pompa Dolomit" icon="⚗️" isOn={actuatorData.phPump} mode="Manual" />
        </div>

        {/* Chart */}
        <SensorChart data={historyData} />

        {/* Footer */}
        <p className="text-center text-gray-700 text-xs mt-8">
          SmartFarm ESP32 · Fuzzy Sugeno · Kangkung Darat
        </p>
      </div>
    </main>
  );
}
