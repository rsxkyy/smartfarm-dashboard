"use client";

export default function ActuatorCard({ title, icon, isOn, mode }) {
  return (
    <div className={`rounded-2xl border p-5 ${isOn ? "border-green-500/40 bg-green-500/10" : "border-gray-700 bg-gray-800/30"}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-gray-400 text-sm font-medium">{title}</span>
        <span className="text-2xl">{icon}</span>
      </div>
      <div className={`text-xl font-bold ${isOn ? "text-green-400" : "text-gray-500"}`}>
        {isOn ? "ON" : "OFF"}
      </div>
      <div className="mt-2 text-xs text-gray-500">
        Mode: <span className="text-gray-400">{mode}</span>
      </div>
    </div>
  );
}
