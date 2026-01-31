"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { 
  ArrowLeft, 
  AlertTriangle, 
  Wind, 
  Users, 
  Car, 
  Thermometer,
  Droplets,
  CloudRain,
  Brain,
  TrendingUp,
  Clock,
  RefreshCw
} from "lucide-react";

function PredictPageContent() {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Input state
  const [inputs, setInputs] = useState({
    // Current pollutants
    currentPM25: 65,
    currentPM10: 110,
    currentNO2: 45,
    currentCO: 1.5,
    currentSO2: 12,
    currentO3: 35,
    
    // Event parameters
    expectedCrowd: parseInt(searchParams.get("crowd") || "500000"),
    eventDurationHours: 8,
    eventStartHour: 5,
    
    // Traffic
    expectedVehicles: 50000,
    trafficDensity: "high",
    heavyVehiclePercentage: 25,
    
    // Weather
    windSpeed: 8,
    temperature: 28,
    humidity: 65,
    isRaining: false,
    
    // Location
    locationName: searchParams.get("location") || "Prayagraj City Center",
  });

  const handleInputChange = (field: string, value: any) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  const runPrediction = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inputs),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setResult(data);
      } else {
        setError(data.error || "Prediction failed");
      }
    } catch (err) {
      setError("Failed to connect to prediction API");
    }
    
    setLoading(false);
  };

  const getAQIColor = (aqi: number) => {
    if (aqi <= 50) return "bg-green-500";
    if (aqi <= 100) return "bg-yellow-500";
    if (aqi <= 150) return "bg-orange-500";
    if (aqi <= 200) return "bg-red-500";
    if (aqi <= 300) return "bg-purple-500";
    return "bg-red-900";
  };

  const getAQITextColor = (aqi: number) => {
    if (aqi <= 50) return "text-green-500";
    if (aqi <= 100) return "text-yellow-500";
    if (aqi <= 150) return "text-orange-500";
    if (aqi <= 200) return "text-red-500";
    if (aqi <= 300) return "text-purple-500";
    return "text-red-900";
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <header className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <a href="/" className="text-gray-400 hover:text-white bg-gray-800 p-2 rounded-full">
            <ArrowLeft size={24} />
          </a>
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Brain className="text-purple-400" />
              AQI Prediction Model
            </h1>
            <p className="text-gray-400">Forecasting air quality impact for planned events</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Inputs */}
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              🌫️ Pollutant Baseline
            </h2>
            <div className="grid grid-cols-3 gap-4">
              {['PM2.5', 'PM10', 'NO2', 'CO', 'SO2', 'O3'].map((p) => (
                <div key={p}>
                  <label className="block text-gray-400 text-xs mb-1">{p}</label>
                  <input
                    type="number"
                    value={(inputs as any)[`current${p.replace('.', '')}`]}
                    onChange={(e) => handleInputChange(`current${p.replace('.', '')}`, parseFloat(e.target.value))}
                    className="w-full bg-gray-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              🎪 Event Details
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-gray-400 text-xs mb-1">Location Name</label>
                <input
                  type="text"
                  value={inputs.locationName}
                  onChange={(e) => handleInputChange("locationName", e.target.value)}
                  className="w-full bg-gray-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-gray-400 text-xs mb-1">Expected Crowd</label>
                <input
                  type="number"
                  value={inputs.expectedCrowd}
                  onChange={(e) => handleInputChange("expectedCrowd", parseInt(e.target.value))}
                  className="w-full bg-gray-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-gray-400 text-xs mb-1">Start Hour (0-23)</label>
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={inputs.eventStartHour}
                  onChange={(e) => handleInputChange("eventStartHour", parseInt(e.target.value))}
                  className="w-full bg-gray-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              🚗 Traffic & Weather
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-400 text-xs mb-1">Traffic Density</label>
                <select
                  value={inputs.trafficDensity}
                  onChange={(e) => handleInputChange("trafficDensity", e.target.value)}
                  className="w-full bg-gray-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="extreme">Extreme</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-400 text-xs mb-1">Wind Speed (km/h)</label>
                <input
                  type="number"
                  value={inputs.windSpeed}
                  onChange={(e) => handleInputChange("windSpeed", parseFloat(e.target.value))}
                  className="w-full bg-gray-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                />
              </div>
              <div className="flex items-center gap-2 mt-4">
                <input
                  type="checkbox"
                  checked={inputs.isRaining}
                  onChange={(e) => handleInputChange("isRaining", e.target.checked)}
                  className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 bg-gray-700 border-gray-600"
                />
                <label className="text-sm text-gray-300 flex items-center gap-1">
                  <CloudRain size={16} className="text-blue-400" /> Is Raining?
                </label>
              </div>
            </div>
          </div>

          <button
            onClick={runPrediction}
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-900/20"
          >
            {loading ? <RefreshCw className="animate-spin" /> : <Brain />}
            {loading ? "Simulating Impact..." : "GENERATE FORECAST"}
          </button>
        </div>

        {/* Right: Results */}
        <div className="space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500 rounded-xl p-4 flex items-center gap-3">
              <AlertTriangle className="text-red-500" />
              <p className="text-red-400">{error}</p>
            </div>
          )}

          {!result && !error && (
            <div className="bg-gray-800 rounded-xl p-12 border border-gray-700 text-center border-dashed">
              <Clock size={48} className="mx-auto text-gray-600 mb-4" />
              <h3 className="text-xl font-semibold text-gray-500">Awaiting Simulation</h3>
              <p className="text-gray-600 mt-2 text-sm">Enter the event parameters on the left to see the 24-hour AQI forecast</p>
            </div>
          )}

          {result && (
            <div className="space-y-6">
              {/* Peak Card */}
              <div className={`rounded-xl p-6 border-2 ${getAQIColor(result.peakPrediction.maxAQI).replace('bg-', 'border-')} bg-opacity-10`}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-sm text-gray-400 uppercase tracking-wider">Peak AQI Forecast</h3>
                    <p className={`text-5xl font-black ${getAQITextColor(result.peakPrediction.maxAQI)}`}>
                      {result.peakPrediction.maxAQI}
                    </p>
                  </div>
                  <div className={`px-4 py-1 rounded-full text-xs font-bold ${getAQIColor(result.peakPrediction.maxAQI)} text-white`}>
                    {result.peakPrediction.riskLevel}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm bg-gray-900/50 p-3 rounded-lg">
                  <div>
                    <span className="text-gray-400">Peak Time:</span>
                    <span className="ml-2 font-mono">{result.peakPrediction.time}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Avg AQI:</span>
                    <span className="ml-2 font-mono">{result.statistics.averageAQI}</span>
                  </div>
                </div>
              </div>

              {/* Alert Card if needed */}
              {result.diversionPlan?.isRequired && (
                <div className="bg-red-900/20 border border-red-500/50 rounded-xl p-6">
                  <h3 className="text-red-500 font-bold flex items-center gap-2 mb-3">
                    <AlertTriangle size={20} />
                    {result.diversionPlan.alertLevel}
                  </h3>
                  <div className="space-y-3">
                    {result.diversionPlan.actions.map((action: any, idx: number) => (
                      <div key={idx} className="bg-gray-900/50 p-3 rounded-lg border-l-4 border-red-500">
                        <p className="font-semibold text-sm">{action.action}</p>
                        <p className="text-xs text-gray-400 mt-1">🕒 {action.timing} | ✨ {action.expectedImpact}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 text-center">
                  <p className="text-2xl font-bold text-orange-400">{result.statistics.hoursAbove100}</p>
                  <p className="text-[10px] text-gray-400 uppercase">Hours &gt;100</p>
                </div>
                <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 text-center">
                  <p className="text-2xl font-bold text-red-500">{result.statistics.hoursAbove200}</p>
                  <p className="text-[10px] text-gray-400 uppercase">Hours &gt;200</p>
                </div>
                <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 text-center">
                  <p className="text-2xl font-bold text-purple-400">{result.statistics.hoursAbove300}</p>
                  <p className="text-[10px] text-gray-400 uppercase">Hours &gt;300</p>
                </div>
              </div>

              {/* Timeline Scroll */}
              <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                <h3 className="text-lg font-semibold mb-4">24-Hour Timeline</h3>
                <div className="space-y-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                  {result.predictions.map((p: any) => (
                    <div key={p.hour} className="flex items-center justify-between p-2 rounded bg-gray-700/30 hover:bg-gray-700/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-gray-400 w-12">{p.time}</span>
                        <div className={`w-3 h-3 rounded-full ${getAQIColor(p.predictedAQI)}`} />
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`font-bold w-10 text-right ${getAQITextColor(p.predictedAQI)}`}>{p.predictedAQI}</span>
                        <span className="text-[10px] text-gray-500 w-24 text-right">{p.riskLevel}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PredictPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-900 flex items-center justify-center">Loading Model...</div>}>
      <PredictPageContent />
    </Suspense>
  );
}