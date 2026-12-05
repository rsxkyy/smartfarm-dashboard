"use client";

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from "recharts";

export default function SensorChart({ data }) {
  return (
    <div className="rounded-2xl border border-gray-700 bg-gray-800/30 p-5">
      <h2 className="text-gray-300 font-semibold mb-4">📈 Histori Sensor Hari Ini</h2>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="time" stroke="#6b7280" tick={{ fontSize: 12 }} />
          <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} />
          <Tooltip
            contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "12px" }}
            labelStyle={{ color: "#e5e7eb" }}
          />
          <Legend />
          <Line type="monotone" dataKey="suhu" stroke="#f97316" strokeWidth={2} dot={false} name="Suhu (°C)" />
          <Line type="monotone" dataKey="kelembaban" stroke="#60a5fa" strokeWidth={2} dot={false} name="Kelembaban (%)" />
          <Line type="monotone" dataKey="soil" stroke="#34d399" strokeWidth={2} dot={false} name="Soil Moisture (%)" />
          <Line type="monotone" dataKey="ph" stroke="#a78bfa" strokeWidth={2} dot={false} name="pH" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
