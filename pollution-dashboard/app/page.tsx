// app/page.tsx
"use client";

import { useState, useEffect } from "react";
import { AlertTriangle, Car, Wind, Clock, MapPin } from "lucide-react";
import dynamic from "next/dynamic";
import AQIChart from "@/components/AQIChart";

// Load map (needs this special import)
const PollutionMap = dynamic(() => import("@/components/PollutionMap"), {
  ssr: false,
  loading: () => (
    <div className="h-96 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400">
      Loading Map...
    </div>
  ),
});

type Zone = {
  id: string;
  name: string;
  currentAQI: number;
  predictedAQI: number;
  peakTime: string;
  lat: number;
  lng: number;
};

type Diversion = {
  id: string;
  action: string;
  zone: string;
  timeWindow: string;
  priority: "high" | "medium" | "low";
};

export default function Dashboard() {
  const [zones, setZones] = useState<Zone[]>([]);
  const [diversions, setDiversions] = useState<Diversion[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/predictions");
      const data = await response.json();

      if (data.error) {
        setError(data.error);
        console.error("API Error:", data);
      } else if (data.zones && Array.isArray(data.zones)) {
        setZones(data.zones);
        setDiversions(data.diversions || []);
        setLastUpdated(data.lastUpdated || new Date().toISOString());
      } else {
        setError("Invalid data format from API");
        console.error("Invalid data:", data);
      }
    } catch (error) {
      console.error("Failed to load data:", error);
      setError("Failed to connect to API");
    }

    setLoading(false);
  };

  const getAQIColor = (aqi: number) => {
    if (aqi <= 50) return "bg-green-500";
    if (aqi <= 100) return "bg-yellow-500";
    if (aqi <= 150) return "bg-orange-500";
    if (aqi <= 200) return "bg-red-500";
    return "bg-purple-500";
  };

  const getAQILabel = (aqi: number) => {
    if (aqi <= 50) return "Good";
    if (aqi <= 100) return "Moderate";
    if (aqi <= 150) return "Unhealthy (Sensitive)";
    if (aqi <= 200) return "Unhealthy";
    return "Severe ⚠️";
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading Dashboard...</div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="bg-red-500/10 border border-red-500 rounded-lg p-6 max-w-md">
          <h2 className="text-red-500 text-xl font-bold mb-2">⚠️ Error</h2>
          <p className="text-white mb-4">{error}</p>
          <div className="text-gray-400 text-sm">
            <p className="font-semibold mb-2">Possible fixes:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Check if API key is set in route.ts</li>
              <li>Restart server: npm run dev</li>
              <li>Wait 10-15 mins for new API key to activate</li>
            </ul>
          </div>
          <button
            onClick={loadData}
            className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* ============================================ */}
      {/* HEADER - WITH EVENT ANALYSIS BUTTON         */}
      {/* ============================================ */}
      <header className="bg-gray-800 px-6 py-4 border-b border-gray-700">
        <div className="flex justify-between items-center">
          {/* Left side - Title */}
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Wind className="text-blue-400" />
              City AQI Prediction Dashboard
            </h1>
            <p className="text-gray-400 text-sm">
              Predicting pollution 24 hours in advance
            </p>
          </div>

          {/* Right side - Buttons + Time */}
          <div className="flex items-center gap-4">
            {/* 🔮 PREDICT AQI BUTTON - NEW! */}
              {/* 📰 EVENTS/NEWS BUTTON - ADD THIS */}
  <a
    href="/events"
    className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-semibold text-sm flex items-center gap-2 transition-colors"
  >
    📰 Live Events
  </a>
            <a
              href="/predict"
              className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg font-semibold text-sm flex items-center gap-2 transition-colors"
            >
              🔮 Predict AQI
            </a>

            {/* 🎪 EVENT ANALYSIS BUTTON */}
            <a
              href="/event-analysis"
              className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg font-semibold text-sm flex items-center gap-2 transition-colors"
            >
              🎪 Event Analysis
            </a>

            {/* Time display */}
            <div className="text-right">
              <p className="text-gray-400 text-sm">Last Updated</p>
              <p className="font-mono">
                {lastUpdated
                  ? new Date(lastUpdated).toLocaleTimeString()
                  : "Loading..."}
              </p>
              <span className="text-xs text-green-400">● Live Data</span>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* CHART - FULL WIDTH */}
          <div className="lg:col-span-3">
            <AQIChart />
          </div>

          {/* ====== LEFT SIDE ====== */}
          <div className="lg:col-span-2 space-y-6">
            {/* 🗺️ MAP SECTION */}
            <div>
              <h2 className="text-xl font-semibold mb-4">
                🗺️ Pollution Heatmap
              </h2>
              <PollutionMap zones={zones} />
            </div>

            {/* 📍 ZONE CARDS SECTION */}
            <div>
              <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
                <MapPin /> Pollution Zones (Next 24 Hours)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {zones && zones.length > 0 ? (
                  zones.map((zone) => (
                    <div
                      key={zone.id}
                      className="bg-gray-800 rounded-lg p-4 border border-gray-700"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-semibold text-lg">{zone.name}</h3>
                        <span
                          className={`px-2 py-1 rounded text-xs font-bold ${getAQIColor(
                            zone.predictedAQI,
                          )}`}
                        >
                          {getAQILabel(zone.predictedAQI)}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <div>
                          <p className="text-gray-400 text-sm">Current AQI</p>
                          <p className="text-2xl font-bold">
                            {zone.currentAQI}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-400 text-sm">Predicted AQI</p>
                          <p
                            className={`text-2xl font-bold ${
                              zone.predictedAQI > 200
                                ? "text-red-500"
                                : "text-orange-400"
                            }`}
                          >
                            {zone.predictedAQI}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <Clock size={14} />
                        Peak expected at {zone.peakTime}
                      </div>
                      <div className="mt-3 pt-3 border-t border-gray-700">
                        <span className="text-gray-400 text-sm">Change: </span>
                        <span
                          className={`font-bold ${
                            zone.predictedAQI > zone.currentAQI
                              ? "text-red-400"
                              : "text-green-400"
                          }`}
                        >
                          {zone.predictedAQI > zone.currentAQI ? "↑" : "↓"}
                          {Math.abs(zone.predictedAQI - zone.currentAQI)} points
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-2 text-center text-gray-400 py-8">
                    No zone data available
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ====== RIGHT SIDE: RECOMMENDATIONS ====== */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Car /> Traffic Recommendations
            </h2>
            <div className="space-y-3">
              {diversions && diversions.length > 0 ? (
                diversions.map((diversion) => (
                  <div
                    key={diversion.id}
                    className={`p-4 rounded-lg border-l-4 ${
                      diversion.priority === "high"
                        ? "bg-red-500/10 border-red-500"
                        : diversion.priority === "medium"
                          ? "bg-yellow-500/10 border-yellow-500"
                          : "bg-blue-500/10 border-blue-500"
                    }`}
                  >
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                        diversion.priority === "high"
                          ? "bg-red-500"
                          : diversion.priority === "medium"
                            ? "bg-yellow-500 text-black"
                            : "bg-blue-500"
                      }`}
                    >
                      {diversion.priority} Priority
                    </span>
                    <p className="font-semibold my-2">{diversion.action}</p>
                    <p className="text-sm text-gray-400">📍 {diversion.zone}</p>
                    <p className="text-sm text-gray-400">
                      🕐 {diversion.timeWindow}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-gray-400 text-center py-4">
                  ✅ No traffic interventions needed
                </div>
              )}
            </div>

            {/* Summary */}
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <AlertTriangle className="text-yellow-500" size={18} />
                Summary
              </h3>
              <ul className="text-sm text-gray-400 space-y-1">
                <li>
                  • {zones.filter((z) => z.predictedAQI > 200).length} zones at
                  SEVERE risk
                </li>
                <li>
                  •{" "}
                  {
                    zones.filter(
                      (z) => z.predictedAQI > 150 && z.predictedAQI <= 200,
                    ).length
                  }{" "}
                  zones at UNHEALTHY risk
                </li>
                <li>• {diversions.length} interventions recommended</li>
              </ul>
            </div>

            {/* Quick Link to Event Analysis */}
            <a
              href="/event-analysis"
              className="block bg-purple-600/20 border border-purple-500 rounded-lg p-4 hover:bg-purple-600/30 transition-colors"
            >
              <h3 className="font-semibold mb-1 flex items-center gap-2">
                🎪 Event Impact Analysis
              </h3>
              <p className="text-sm text-gray-400">
                Analyze AQI impact during mass gatherings like Kumbh Mela
              </p>
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
