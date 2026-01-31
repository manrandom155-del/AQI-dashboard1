// app/event-analysis/page.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Users,
  AlertTriangle,
  TrendingUp,
  Clock,
  FileText,
  Info,
} from "lucide-react";

type HistoricalPeriod = {
  period: string;
  avgPM25: number;
  avgPM10: number;
  avgNO2: number;
  avgSO2: number;
  avgCO: number;
  avgO3: number;
  avgAQI: number;
  category: string;
};

type ForecastHour = {
  hour: number;
  time: string;
  predictedAQI: number;
  pm25: number;
  pm10: number;
  no2: number;
  status: string;
  confidence: number;
};

type EventAnalysisData = {
  success: boolean;
  section1_historicalData: {
    title: string;
    description: string;
    eventInfo: {
      name: string;
      location: string;
      dates: string;
      estimatedAttendance: string;
    };
    data: {
      before: HistoricalPeriod;
      during: HistoricalPeriod;
      peak: any;
      after: HistoricalPeriod;
    };
    comparison: {
      pm25Increase: string;
      pm10Increase: string;
      aqiIncrease: string;
    };
  };
  section2_patternAnalysis: {
    title: string;
    patterns: any;
    keyFindings: string[];
  };
  section3_forecast: {
    title: string;
    parameters: {
      baselineAQI: number;
      eventStartHour: string;
      eventIntensity: string;
    };
    statistics: {
      min: number;
      max: number;
      avg: number;
      peakHour: string;
    };
    hourlyForecast: ForecastHour[];
  };
  section4_methodology: {
    title: string;
    methodology: string[];
    assumptions: string[];
    uncertaintyFactors: Array<{
      factor: string;
      impact: string;
      description: string;
    }>;
  };
  section5_dataSources: {
    title: string;
    sources: Array<{
      name: string;
      url?: string;
      type: string;
      description?: string;
      citation?: string;
    }>;
  };
};

export default function EventAnalysisPage() {
  const [data, setData] = useState<EventAnalysisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form state for custom forecast
  const [baselineAQI, setBaselineAQI] = useState(120);
  const [eventStartHour, setEventStartHour] = useState(6);
  const [eventIntensity, setEventIntensity] = useState("high");
  const [eventName, setEventName] = useState("Public Procession");

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/event-analysis?baseline=${baselineAQI}&startHour=${eventStartHour}&intensity=${eventIntensity}&eventName=${encodeURIComponent(eventName)}`
      );
      const result = await response.json();
      if (result.success) {
        setData(result);
      } else {
        setError(result.error || "Failed to fetch data");
      }
    } catch (err) {
      setError("Failed to connect to API");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading Event Analysis...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-red-500 text-xl">{error || "No data available"}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 px-6 py-4 border-b border-gray-700">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-gray-400 hover:text-white">
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              🎪 Event Impact Analysis
            </h1>
            <p className="text-gray-400 text-sm">
              Historical Data & Forecasting for Mass Gathering Events
            </p>
          </div>
        </div>
      </header>

      <main className="p-6 max-w-7xl mx-auto">
        {/* Custom Forecast Form */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6 border border-gray-700">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            🔮 Generate Custom Forecast
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-gray-400 text-sm mb-1">Event Name</label>
              <input
                type="text"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                className="w-full bg-gray-700 rounded px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm mb-1">Baseline AQI</label>
              <input
                type="number"
                value={baselineAQI}
                onChange={(e) => setBaselineAQI(parseInt(e.target.value))}
                className="w-full bg-gray-700 rounded px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm mb-1">Event Start Hour</label>
              <select
                value={eventStartHour}
                onChange={(e) => setEventStartHour(parseInt(e.target.value))}
                className="w-full bg-gray-700 rounded px-3 py-2 text-white"
              >
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={i}>
                    {i.toString().padStart(2, "0")}:00
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-gray-400 text-sm mb-1">Event Intensity</label>
              <select
                value={eventIntensity}
                onChange={(e) => setEventIntensity(e.target.value)}
                className="w-full bg-gray-700 rounded px-3 py-2 text-white"
              >
                <option value="low">Low (Small gathering)</option>
                <option value="medium">Medium (City event)</option>
                <option value="high">High (Major festival)</option>
                <option value="extreme">Extreme (Kumbh-scale)</option>
              </select>
            </div>
          </div>
          <button
            onClick={fetchData}
            className="mt-4 bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded font-semibold"
          >
            Generate Forecast
          </button>
        </div>

        {/* Section 1: Historical Data Summary */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6 border border-gray-700">
          <h2 className="text-xl font-semibold mb-2 flex items-center gap-2">
            <Calendar className="text-blue-400" />
            {data.section1_historicalData.title}
          </h2>
          <p className="text-gray-400 text-sm mb-4">
            {data.section1_historicalData.description}
          </p>

          {/* Event Info */}
          <div className="bg-gray-700/50 rounded-lg p-4 mb-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-gray-400">Event</p>
                <p className="font-semibold">{data.section1_historicalData.eventInfo.name}</p>
              </div>
              <div>
                <p className="text-gray-400">Location</p>
                <p className="font-semibold">{data.section1_historicalData.eventInfo.location}</p>
              </div>
              <div>
                <p className="text-gray-400">Duration</p>
                <p className="font-semibold">{data.section1_historicalData.eventInfo.dates}</p>
              </div>
              <div>
                <p className="text-gray-400">Attendance</p>
                <p className="font-semibold">{data.section1_historicalData.eventInfo.estimatedAttendance}</p>
              </div>
            </div>
          </div>

          {/* Historical Data Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-3 px-4">Period</th>
                  <th className="text-center py-3 px-2">PM2.5</th>
                  <th className="text-center py-3 px-2">PM10</th>
                  <th className="text-center py-3 px-2">NO₂</th>
                  <th className="text-center py-3 px-2">SO₂</th>
                  <th className="text-center py-3 px-2">CO</th>
                  <th className="text-center py-3 px-2">O₃</th>
                  <th className="text-center py-3 px-2">AQI</th>
                  <th className="text-center py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {/* Before */}
                <tr className="border-b border-gray-700/50">
                  <td className="py-3 px-4">
                    <span className="font-semibold">Before Event</span>
                    <br />
                    <span className="text-xs text-gray-400">
                      {data.section1_historicalData.data.before.period}
                    </span>
                  </td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.before.avgPM25}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.before.avgPM10}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.before.avgNO2}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.before.avgSO2}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.before.avgCO}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.before.avgO3}</td>
                  <td className="text-center py-3 px-2 font-bold">{data.section1_historicalData.data.before.avgAQI}</td>
                  <td className="text-center py-3 px-4">
                    <span className="px-2 py-1 rounded text-xs bg-orange-500">
                      {data.section1_historicalData.data.before.category}
                    </span>
                  </td>
                </tr>
                {/* During */}
                <tr className="border-b border-gray-700/50 bg-red-500/10">
                  <td className="py-3 px-4">
                    <span className="font-semibold">During Event</span>
                    <br />
                    <span className="text-xs text-gray-400">
                      {data.section1_historicalData.data.during.period}
                    </span>
                  </td>
                  <td className="text-center py-3 px-2 text-red-400 font-bold">{data.section1_historicalData.data.during.avgPM25}</td>
                  <td className="text-center py-3 px-2 text-red-400 font-bold">{data.section1_historicalData.data.during.avgPM10}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.during.avgNO2}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.during.avgSO2}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.during.avgCO}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.during.avgO3}</td>
                  <td className="text-center py-3 px-2 font-bold text-red-400">{data.section1_historicalData.data.during.avgAQI}</td>
                  <td className="text-center py-3 px-4">
                    <span className="px-2 py-1 rounded text-xs bg-purple-500">
                      {data.section1_historicalData.data.during.category}
                    </span>
                  </td>
                </tr>
                {/* Peak Day */}
                <tr className="border-b border-gray-700/50 bg-red-500/20">
                  <td className="py-3 px-4">
                    <span className="font-semibold">🔴 Peak Day</span>
                    <br />
                    <span className="text-xs text-gray-400">
                      {data.section1_historicalData.data.peak.date}
                    </span>
                  </td>
                  <td className="text-center py-3 px-2 text-red-500 font-bold">{data.section1_historicalData.data.peak.PM25}</td>
                  <td className="text-center py-3 px-2 text-red-500 font-bold">{data.section1_historicalData.data.peak.PM10}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.peak.NO2}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.peak.SO2}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.peak.CO}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.peak.O3}</td>
                  <td className="text-center py-3 px-2 font-bold text-red-500">{data.section1_historicalData.data.peak.AQI}</td>
                  <td className="text-center py-3 px-4">
                    <span className="px-2 py-1 rounded text-xs bg-red-900">
                      {data.section1_historicalData.data.peak.category}
                    </span>
                  </td>
                </tr>
                {/* After */}
                <tr>
                  <td className="py-3 px-4">
                    <span className="font-semibold">After Event</span>
                    <br />
                    <span className="text-xs text-gray-400">
                      {data.section1_historicalData.data.after.period}
                    </span>
                  </td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.after.avgPM25}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.after.avgPM10}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.after.avgNO2}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.after.avgSO2}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.after.avgCO}</td>
                  <td className="text-center py-3 px-2">{data.section1_historicalData.data.after.avgO3}</td>
                  <td className="text-center py-3 px-2 font-bold">{data.section1_historicalData.data.after.avgAQI}</td>
                  <td className="text-center py-3 px-4">
                    <span className="px-2 py-1 rounded text-xs bg-orange-500">
                      {data.section1_historicalData.data.after.category}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Comparison Stats */}
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-center">
              <p className="text-gray-400 text-sm">PM2.5 Increase</p>
              <p className="text-2xl font-bold text-red-500">
                ↑ {data.section1_historicalData.comparison.pm25Increase}
              </p>
            </div>
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-center">
              <p className="text-gray-400 text-sm">PM10 Increase</p>
              <p className="text-2xl font-bold text-red-500">
                ↑ {data.section1_historicalData.comparison.pm10Increase}
              </p>
            </div>
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-center">
              <p className="text-gray-400 text-sm">AQI Increase</p>
              <p className="text-2xl font-bold text-red-500">
                ↑ {data.section1_historicalData.comparison.aqiIncrease}
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Pattern Analysis */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6 border border-gray-700">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="text-yellow-400" />
            {data.section2_patternAnalysis.title}
          </h2>

          {/* Key Findings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {data.section2_patternAnalysis.keyFindings.map((finding, index) => (
              <div key={index} className="flex items-start gap-2 bg-gray-700/50 p-3 rounded">
                <span className="text-yellow-400">📌</span>
                <span className="text-sm">{finding}</span>
              </div>
            ))}
          </div>

          {/* Pattern Timeline */}
          <div className="mt-6">
            <h3 className="font-semibold mb-3">Pollution Spike Timeline</h3>
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-600"></div>
              
              {/* 48 hours before */}
              <div className="relative pl-10 pb-4">
                <div className="absolute left-2.5 w-3 h-3 bg-yellow-500 rounded-full"></div>
                <p className="font-semibold text-yellow-400">48 Hours Before</p>
                <p className="text-sm text-gray-400">{data.section2_patternAnalysis.patterns.prePeakBehavior.hours48Before}</p>
              </div>
              
              {/* 24 hours before */}
              <div className="relative pl-10 pb-4">
                <div className="absolute left-2.5 w-3 h-3 bg-orange-500 rounded-full"></div>
                <p className="font-semibold text-orange-400">24 Hours Before</p>
                <p className="text-sm text-gray-400">{data.section2_patternAnalysis.patterns.prePeakBehavior.hours24Before}</p>
              </div>

              {/* Peak */}
              <div className="relative pl-10 pb-4">
                <div className="absolute left-2.5 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <p className="font-semibold text-red-500">🔴 Peak Event</p>
                <p className="text-sm text-gray-400">{data.section2_patternAnalysis.patterns.peakBehavior.duration}</p>
                <p className="text-sm text-red-400">{data.section2_patternAnalysis.patterns.peakBehavior.maxIncrease}</p>
              </div>

              {/* 24 hours after */}
              <div className="relative pl-10 pb-4">
                <div className="absolute left-2.5 w-3 h-3 bg-orange-500 rounded-full"></div>
                <p className="font-semibold text-orange-400">24 Hours After</p>
                <p className="text-sm text-gray-400">{data.section2_patternAnalysis.patterns.postPeakRecovery.hours24After}</p>
              </div>

              {/* 48 hours after */}
              <div className="relative pl-10">
                <div className="absolute left-2.5 w-3 h-3 bg-green-500 rounded-full"></div>
                <p className="font-semibold text-green-400">48 Hours After</p>
                <p className="text-sm text-gray-400">{data.section2_patternAnalysis.patterns.postPeakRecovery.hours48After}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: 24-Hour Forecast */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6 border border-gray-700">
          <h2 className="text-xl font-semibold mb-2 flex items-center gap-2">
            <Clock className="text-green-400" />
            {data.section3_forecast.title}
          </h2>
          <p className="text-gray-400 text-sm mb-4">
            Event starts at {data.section3_forecast.parameters.eventStartHour} | 
            Intensity: {data.section3_forecast.parameters.eventIntensity} | 
            Baseline AQI: {data.section3_forecast.parameters.baselineAQI}
          </p>

          {/* Statistics */}
          <div className="grid grid-cols-4 gap-4 mb-4">
            <div className="bg-gray-700 rounded p-3 text-center">
              <p className="text-gray-400 text-sm">Min AQI</p>
              <p className="text-xl font-bold text-green-400">{data.section3_forecast.statistics.min}</p>
            </div>
            <div className="bg-gray-700 rounded p-3 text-center">
              <p className="text-gray-400 text-sm">Max AQI</p>
              <p className="text-xl font-bold text-red-500">{data.section3_forecast.statistics.max}</p>
            </div>
            <div className="bg-gray-700 rounded p-3 text-center">
              <p className="text-gray-400 text-sm">Average AQI</p>
              <p className="text-xl font-bold text-yellow-400">{data.section3_forecast.statistics.avg}</p>
            </div>
            <div className="bg-gray-700 rounded p-3 text-center">
              <p className="text-gray-400 text-sm">Peak Hour</p>
              <p className="text-xl font-bold text-red-400">{data.section3_forecast.statistics.peakHour}</p>
            </div>
          </div>

          {/* Forecast Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-2 px-3">Time</th>
                  <th className="text-center py-2 px-3">AQI</th>
                  <th className="text-center py-2 px-3">PM2.5</th>
                  <th className="text-center py-2 px-3">PM10</th>
                  <th className="text-center py-2 px-3">NO₂</th>
                  <th className="text-center py-2 px-3">Status</th>
                  <th className="text-center py-2 px-3">Confidence</th>
                </tr>
              </thead>
              <tbody>
                {data.section3_forecast.hourlyForecast.map((hour) => (
                  <tr 
                    key={hour.hour} 
                    className={`border-b border-gray-700/50 ${
                      hour.time === data.section3_forecast.statistics.peakHour 
                        ? "bg-red-500/20" 
                        : ""
                    }`}
                  >
                    <td className="py-2 px-3 font-mono">
                      {hour.time}
                      {hour.time === data.section3_forecast.parameters.eventStartHour && 
                        <span className="ml-2 text-xs text-blue-400">🎪 Start</span>
                      }
                      {hour.time === data.section3_forecast.statistics.peakHour && 
                        <span className="ml-2 text-xs text-red-400">🔴 Peak</span>
                      }
                    </td>
                    <td className="text-center py-2 px-3">
                      <span className={`font-bold ${getAQITextColor(hour.predictedAQI)}`}>
                        {hour.predictedAQI}
                      </span>
                    </td>
                    <td className="text-center py-2 px-3">{hour.pm25}</td>
                    <td className="text-center py-2 px-3">{hour.pm10}</td>
                    <td className="text-center py-2 px-3">{hour.no2}</td>
                    <td className="text-center py-2 px-3">
                      <span className={`px-2 py-0.5 rounded text-xs ${getAQIColor(hour.predictedAQI)}`}>
                        {hour.status}
                      </span>
                    </td>
                    <td className="text-center py-2 px-3 text-gray-400">{hour.confidence}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 4: Methodology */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6 border border-gray-700">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Info className="text-blue-400" />
            {data.section4_methodology.title}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Methodology Steps */}
            <div>
              <h3 className="font-semibold mb-2">Prediction Methodology</h3>
              <ol className="space-y-2 text-sm text-gray-300">
                {data.section4_methodology.methodology.map((step, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-blue-400 font-bold">{index + 1}.</span>
                    {step.substring(step.indexOf(" ") + 1)}
                  </li>
                ))}
              </ol>
            </div>

            {/* Assumptions */}
            <div>
              <h3 className="font-semibold mb-2">Assumptions</h3>
              <ul className="space-y-2 text-sm text-gray-300">
                {data.section4_methodology.assumptions.map((assumption, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-yellow-400">•</span>
                    {assumption}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Uncertainty Factors */}
          <div className="mt-6">
            <h3 className="font-semibold mb-3">Uncertainty Factors</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data.section4_methodology.uncertaintyFactors.map((factor, index) => (
                <div key={index} className="bg-gray-700/50 rounded p-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium">{factor.factor}</span>
                    <span className="text-yellow-400 text-sm">{factor.impact}</span>
                  </div>
                  <p className="text-xs text-gray-400">{factor.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Section 5: Data Sources */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <FileText className="text-purple-400" />
            {data.section5_dataSources.title}
          </h2>

          <div className="space-y-3">
            {data.section5_dataSources.sources.map((source, index) => (
              <div key={index} className="bg-gray-700/50 rounded p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold">{source.name}</h4>
                    <span className="text-xs text-blue-400">{source.type}</span>
                  </div>
                  {source.url && (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 text-sm"
                    >
                      🔗 Visit
                    </a>
                  )}
                </div>
                {source.description && (
                  <p className="text-sm text-gray-400 mt-1">{source.description}</p>
                )}
                {source.citation && (
                  <p className="text-xs text-gray-500 mt-1 italic">{source.citation}</p>
                )}
              </div>
            ))}
          </div>

          {/* Disclaimer */}
          <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded">
            <p className="text-sm text-yellow-400">
              ⚠️ <strong>Disclaimer:</strong> Predictions are based on historical patterns and may vary based on actual conditions. For official air quality data, refer to CPCB/SAMEER app.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}