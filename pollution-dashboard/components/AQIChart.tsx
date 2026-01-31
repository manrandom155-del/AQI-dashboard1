// components/AQIChart.tsx
"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

export default function AQIChart() {
  // Fake 24-hour prediction data
  const data = [
    { time: "12 AM", aqi: 80 },
    { time: "2 AM", aqi: 70 },
    { time: "4 AM", aqi: 65 },
    { time: "6 AM", aqi: 90 },
    { time: "8 AM", aqi: 140 },
    { time: "10 AM", aqi: 160 },
    { time: "12 PM", aqi: 155 },
    { time: "2 PM", aqi: 180 },
    { time: "4 PM", aqi: 220 },
    { time: "5 PM", aqi: 285 }, // Peak!
    { time: "6 PM", aqi: 250 },
    { time: "8 PM", aqi: 190 },
    { time: "10 PM", aqi: 140 },
  ];

  return (
    <div className="bg-gray-800 p-4 rounded-lg">
      <h3 className="text-lg font-semibold mb-4">
        📈 24-Hour AQI Forecast (MG Road)
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="time" stroke="#9CA3AF" />
          <YAxis stroke="#9CA3AF" />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1F2937",
              border: "1px solid #374151",
            }}
          />
          <Legend />

          {/* Danger line at AQI 200 */}
          <ReferenceLine
            y={200}
            stroke="#EF4444"
            strokeDasharray="5 5"
            label={{ value: "Severe", fill: "#EF4444" }}
          />

          {/* Warning line at AQI 150 */}
          <ReferenceLine
            y={150}
            stroke="#F97316"
            strokeDasharray="5 5"
            label={{ value: "Unhealthy", fill: "#F97316" }}
          />

          <Line
            type="monotone"
            dataKey="aqi"
            stroke="#3B82F6"
            strokeWidth={2}
            dot={{ fill: "#3B82F6" }}
            name="Predicted AQI"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
