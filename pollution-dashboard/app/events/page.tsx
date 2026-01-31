// app/events/page.tsx
"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  Newspaper,
  MapPin,
  Users,
  AlertTriangle,
  Clock,
  ExternalLink,
  RefreshCw,
  Search,
  Map,
  List,
} from "lucide-react";

// Dynamic import for the map (Leaflet needs this)
const EventsMap = dynamic(() => import("@/components/EventsMap"), {
  ssr: false,
  loading: () => (
    <div className="h-96 bg-gray-800 rounded-lg flex items-center justify-center">
      <p className="text-gray-400">Loading map...</p>
    </div>
  ),
});

interface NewsArticle {
  title: string;
  description: string;
  source: string;
  url: string;
  publishedAt: string;
  imageUrl: string | null;
  eventType: string;
  location: string | null;
  potentialCrowd: string;
  aqiImpact: string;
}

interface NewsData {
  success: boolean;
  error?: string;
  message?: string;
  totalArticles: number;
  summary: {
    severeImpactEvents: number;
    highImpactEvents: number;
    moderateImpactEvents: number;
  };
  alerts: Array<{
    title: string;
    location: string | null;
    impact: string;
    eventType: string;
  }>;
  articles: NewsArticle[];
}

export default function EventsPage() {
  const [data, setData] = useState<NewsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [viewMode, setViewMode] = useState<"map" | "list" | "both">("both");

  const fetchNews = async (query?: string, location?: string) => {
    setLoading(true);
    setError(null);

    try {
      let url = "/api/news";
      const params = new URLSearchParams();

      if (query) params.append("query", query);
      if (location) params.append("location", location);

      if (params.toString()) {
        url += "?" + params.toString();
      }

      const response = await fetch(url);
      const result = await response.json();

      if (result.success) {
        setData(result);
      } else {
        setError(result.error || result.message || "Failed to fetch news");
      }
    } catch (err) {
      setError("Failed to connect to news API");
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const handleSearch = () => {
    fetchNews(searchQuery || undefined, searchLocation || undefined);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const getImpactColor = (impact: string) => {
    if (impact.includes("Severe")) return "bg-red-500";
    if (impact.includes("High")) return "bg-orange-500";
    if (impact.includes("Moderate")) return "bg-yellow-500";
    return "bg-green-500";
  };

  const getImpactBorderColor = (impact: string) => {
    if (impact.includes("Severe")) return "border-red-500";
    if (impact.includes("High")) return "border-orange-500";
    if (impact.includes("Moderate")) return "border-yellow-500";
    return "border-green-500";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getCrowdNumber = (crowd: string): number => {
    if (crowd.includes("Very Large")) return 500000;
    if (crowd.includes("Large")) return 100000;
    if (crowd.includes("Medium")) return 10000;
    return 1000;
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 px-6 py-4 border-b border-gray-700">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <a href="/" className="text-gray-400 hover:text-white">
              <ArrowLeft size={24} />
            </a>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <Newspaper className="text-blue-400" />
                📰 Real-Time Event Tracker
              </h1>
              <p className="text-gray-400 text-sm">
                Live news about rallies, protests, gatherings affecting air quality
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex bg-gray-700 rounded-lg p-1">
              <button
                onClick={() => setViewMode("map")}
                className={`px-3 py-1 rounded text-sm flex items-center gap-1 ${
                  viewMode === "map" ? "bg-blue-600" : "hover:bg-gray-600"
                }`}
              >
                <Map size={16} />
                Map
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`px-3 py-1 rounded text-sm flex items-center gap-1 ${
                  viewMode === "list" ? "bg-blue-600" : "hover:bg-gray-600"
                }`}
              >
                <List size={16} />
                List
              </button>
              <button
                onClick={() => setViewMode("both")}
                className={`px-3 py-1 rounded text-sm flex items-center gap-1 ${
                  viewMode === "both" ? "bg-blue-600" : "hover:bg-gray-600"
                }`}
              >
                Both
              </button>
            </div>

            {/* Refresh Button */}
            <button
              onClick={() => fetchNews()}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg flex items-center gap-2"
            >
              <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="p-6 max-w-7xl mx-auto">
        {/* Search Section */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6 border border-gray-700">
          <h2 className="font-semibold mb-3 flex items-center gap-2">
            <Search size={18} />
            Search Events
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-gray-400 text-sm mb-1">Keywords</label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="e.g., rally, protest, festival"
                className="w-full bg-gray-700 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm mb-1">Location</label>
              <input
                type="text"
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="e.g., Delhi, Mumbai, Kolkata"
                className="w-full bg-gray-700 rounded px-3 py-2"
              />
            </div>
            <div className="md:col-span-2 flex items-end gap-2">
              <button
                onClick={handleSearch}
                disabled={loading}
                className="flex-1 bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg font-semibold flex items-center justify-center gap-2"
              >
                {loading ? "Searching..." : <>🔍 Search Events <span className="text-xs font-normal opacity-75">(Strict)</span></>}
              </button>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSearchLocation("");
                  fetchNews(undefined, undefined);
                }}
                className="bg-gray-600 hover:bg-gray-500 px-4 py-2 rounded-lg"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap gap-2 mt-3">
            <span className="text-gray-400 text-sm">Quick search:</span>
            {["Rally Delhi", "Protest Mumbai", "Festival", "Farmers Protest", "Kumbh Mela"].map(
              (term) => (
                <button
                  key={term}
                  onClick={() => {
                    setSearchQuery(term);
                    fetchNews(term);
                  }}
                  className="bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded text-xs"
                >
                  {term}
                </button>
              )
            )}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-500/10 border border-red-500 rounded-lg p-4 mb-6">
            <h3 className="text-red-400 font-bold flex items-center gap-2">
              <AlertTriangle size={18} />
              Error
            </h3>
            <p className="text-gray-300">{error}</p>
            {error.includes("NewsAPI key") && (
              <div className="mt-3 text-sm text-gray-400">
                <p className="font-semibold">How to fix:</p>
                <ol className="list-decimal list-inside mt-1 space-y-1">
                  <li>
                    Go to{" "}
                    <a
                      href="https://newsapi.org/"
                      target="_blank"
                      className="text-blue-400 hover:underline"
                    >
                      newsapi.org
                    </a>{" "}
                    and sign up (free)
                  </li>
                  <li>Copy your API key</li>
                  <li>
                    Open <code className="bg-gray-800 px-1 rounded">app/api/news/route.ts</code>
                  </li>
                  <li>
                    Replace <code className="bg-gray-800 px-1 rounded">PASTE_YOUR_NEWSAPI_KEY_HERE</code> with your key
                  </li>
                  <li>Restart the server</li>
                </ol>
              </div>
            )}
          </div>
        )}

        {/* Loading State */}
        {loading && !data && (
          <div className="text-center py-12">
            <div className="text-4xl animate-bounce mb-4">📰</div>
            <p className="text-gray-400">Fetching latest news about events...</p>
          </div>
        )}

        {/* Data Display */}
        {data && (
          <>
            {/* Alerts Banner */}
            {data.alerts && data.alerts.length > 0 && (
              <div className="bg-red-500/20 border-2 border-red-500 rounded-lg p-4 mb-6 animate-pulse">
                <h2 className="text-xl font-bold text-red-400 flex items-center gap-2 mb-3">
                  <AlertTriangle />
                  🚨 High Impact Events Detected!
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {data.alerts.slice(0, 4).map((alert, idx) => (
                    <div
                      key={idx}
                      className="bg-red-500/10 p-3 rounded flex items-start gap-3"
                    >
                      <span className="text-2xl">{alert.eventType.split(" ")[0]}</span>
                      <div>
                        <p className="font-semibold line-clamp-1">{alert.title}</p>
                        <p className="text-sm text-gray-400">
                          📍 {alert.location || "India"} • {alert.impact.split("(")[0]}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gray-800 rounded-lg p-4 text-center border border-gray-700">
                <p className="text-3xl font-bold text-blue-400">{data.totalArticles}</p>
                <p className="text-sm text-gray-400">Total Events</p>
              </div>
              <div className="bg-gray-800 rounded-lg p-4 text-center border border-red-500/50">
                <p className="text-3xl font-bold text-red-500">
                  {data.summary.severeImpactEvents}
                </p>
                <p className="text-sm text-gray-400">Severe Impact</p>
              </div>
              <div className="bg-gray-800 rounded-lg p-4 text-center border border-orange-500/50">
                <p className="text-3xl font-bold text-orange-500">
                  {data.summary.highImpactEvents}
                </p>
                <p className="text-sm text-gray-400">High Impact</p>
              </div>
              <div className="bg-gray-800 rounded-lg p-4 text-center border border-yellow-500/50">
                <p className="text-3xl font-bold text-yellow-500">
                  {data.summary.moderateImpactEvents}
                </p>
                <p className="text-sm text-gray-400">Moderate Impact</p>
              </div>
            </div>

            {/* Map View */}
            {(viewMode === "map" || viewMode === "both") && (
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Map className="text-blue-400" />
                  🗺️ Events Map
                </h2>
                <EventsMap articles={data.articles} />
              </div>
            )}

            {/* List View */}
            {(viewMode === "list" || viewMode === "both") && (
              <div className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <h2 className="text-xl font-semibold flex items-center gap-2">
                    <List className="text-green-400" />
                    {searchLocation ? `Events in "${searchLocation}"` : "Latest Events"} ({data.articles.length})
                  </h2>
                  
                  {searchLocation && (
                    <div className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full">
                      <span className="text-xs text-blue-400 font-medium">Strict Location Filter Active</span>
                      <button 
                        onClick={() => {
                          setSearchLocation("");
                          fetchNews(searchQuery || undefined, undefined);
                        }}
                        className="text-blue-400 hover:text-white transition-colors"
                      >
                        <AlertTriangle size={14} className="rotate-180" />
                      </button>
                    </div>
                  )}
                </div>

                {data.articles.length === 0 ? (
                  <div className="bg-gray-800 rounded-lg p-8 text-center">
                    <p className="text-4xl mb-2">🔍</p>
                    <p className="text-gray-400">
                      No events found. Try different search terms.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {data.articles.map((article, idx) => (
                      <div
                        key={idx}
                        className={`bg-gray-800 rounded-lg p-4 border-l-4 ${getImpactBorderColor(
                          article.aqiImpact
                        )}`}
                      >
                        <div className="flex gap-4">
                          {/* Image */}
                          {article.imageUrl && (
                            <img
                              src={article.imageUrl}
                              alt=""
                              className="w-24 h-20 object-cover rounded hidden md:block"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = "none";
                              }}
                            />
                          )}

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            {/* Tags */}
                            <div className="flex flex-wrap gap-2 mb-2">
                              <span className="bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded text-xs">
                                {article.eventType}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded text-xs text-white ${getImpactColor(
                                  article.aqiImpact
                                )}`}
                              >
                                {article.aqiImpact.split("(")[0].trim()}
                              </span>
                              {article.location && (
                                <span className="bg-gray-700 px-2 py-0.5 rounded text-xs flex items-center gap-1">
                                  <MapPin size={10} />
                                  {article.location}
                                </span>
                              )}
                            </div>

                            {/* Title */}
                            <h3 className="font-semibold mb-1 line-clamp-2">
                              {article.title}
                            </h3>

                            {/* Meta */}
                            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mb-2">
                              <span className="flex items-center gap-1">
                                <Users size={12} />
                                {article.potentialCrowd}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock size={12} />
                                {formatDate(article.publishedAt)}
                              </span>
                              <span>{article.source}</span>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2">
                              <a
                                href={`/predict?crowd=${getCrowdNumber(
                                  article.potentialCrowd
                                )}&location=${encodeURIComponent(
                                  article.location || "City Center"
                                )}&eventName=${encodeURIComponent(
                                  article.title.slice(0, 50)
                                )}`}
                                className="bg-purple-600 hover:bg-purple-700 px-3 py-1 rounded text-xs font-semibold"
                              >
                                🔮 Predict AQI
                              </a>
                              <a
                                href={article.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded text-xs flex items-center gap-1"
                              >
                                Read
                                <ExternalLink size={12} />
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}