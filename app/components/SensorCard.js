"use client";

export default function SensorCard({ title, value, unit, icon, color, status }) {
  const borderColor = {
    green: "border-green-500/40 bg-green-500/10",
    blue: "border-blue-500/40 bg-blue-500/10",
    yellow: "border-yellow-500/40 bg-yellow-500/10",
    orange: "border-orange-500/40 bg-orange-500/10",
    purple: "border-purple-500/40 bg-purple-500/10",
  };

  const textColor = {
    green: "text-green-400",
    blue: "text-blue-400",
    yellow: "text-yellow-400",
    orange: "text-orange-400",
    purple: "text-purple-400",
  };

  return (
    <div className={`rounded-2xl border p-5 ${borderColor[color]}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-gray-400 text-sm font-medium">{title}</span>
        <span className="text-2xl">{icon}</span>
      </div>
      <div className={`text-3xl font-bold ${textColor[color]}`}>
        {value ?? "--"}
        <span className="text-lg font-normal text-gray-400 ml-1">{unit}</span>
      </div>
      {status && <div className="mt-2 text-xs text-gray-500">{status}</div>}
    </div>
  );
}
