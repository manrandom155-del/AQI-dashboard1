// components/EventsMap.tsx
"use client";

import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

// City coordinates for India
const CITY_COORDINATES: Record<string, [number, number]> = {
  // Major Cities
  Delhi: [28.6139, 77.209],
  "New Delhi": [28.6139, 77.209],
  Mumbai: [19.076, 72.8777],
  Kolkata: [22.5726, 88.3639],
  Chennai: [13.0827, 80.2707],
  Bangalore: [12.9716, 77.5946],
  Bengaluru: [12.9716, 77.5946],
  Hyderabad: [17.385, 78.4867],
  Pune: [18.5204, 73.8567],
  Ahmedabad: [23.0225, 72.5714],
  Jaipur: [26.9124, 75.7873],
  Lucknow: [26.8467, 80.9462],
  Kanpur: [26.4499, 80.3319],
  Nagpur: [21.1458, 79.0882],
  Prayagraj: [25.4358, 81.8463],
  Allahabad: [25.4358, 81.8463],
  Varanasi: [25.3176, 82.9739],
  Patna: [25.5941, 85.1376],
  Bhopal: [23.2599, 77.4126],
  Chandigarh: [30.7333, 76.7794],
  Surat: [21.1702, 72.8311],
  Indore: [22.7196, 75.8577],
  Kochi: [9.9312, 76.2673],
  Guwahati: [26.1445, 91.7362],
  Ranchi: [23.3441, 85.3096],
  Shimla: [31.1048, 77.1734],
  Dehradun: [30.3165, 78.0322],
  Agra: [27.1767, 78.0081],
  Noida: [28.5355, 77.391],
  Gurgaon: [28.4595, 77.0266],
  Gurugram: [28.4595, 77.0266],
  Faridabad: [28.4089, 77.3178],
  Ghaziabad: [28.6692, 77.4538],
  Coimbatore: [11.0168, 76.9558],
  Visakhapatnam: [17.6868, 83.2185],
  Thiruvananthapuram: [8.5241, 76.9366],
  Mysore: [12.2958, 76.6394],
  Mysuru: [12.2958, 76.6394],
  Mangalore: [12.9141, 74.856],
  Mangaluru: [12.9141, 74.856],
  Jammu: [32.7266, 74.857],
  Srinagar: [34.0837, 74.7973],
  Amritsar: [31.634, 74.8723],
  Ludhiana: [30.901, 75.8573],
  Jalandhar: [31.326, 75.5762],
  Jodhpur: [26.2389, 73.0243],
  Udaipur: [24.5854, 73.7125],
  Raipur: [21.2514, 81.6296],
  Bhubaneswar: [20.2961, 85.8245],
  Vijayawada: [16.5062, 80.648],
  Madurai: [9.9252, 78.1198],
  Tiruchirappalli: [10.7905, 78.7047],
  Salem: [11.6643, 78.146],
  Rajkot: [22.3039, 70.8022],
  Vadodara: [22.3072, 73.1812],

  // States (center coordinates)
  "Uttar Pradesh": [26.8, 80.9],
  Maharashtra: [19.7515, 75.7139],
  Karnataka: [15.3173, 75.7139],
  "Tamil Nadu": [11.1271, 78.6569],
  "West Bengal": [22.9868, 87.855],
  Rajasthan: [27.0238, 74.2179],
  Gujarat: [22.2587, 71.1924],
  "Madhya Pradesh": [22.9734, 78.6569],
  Bihar: [25.0961, 85.3131],
  Punjab: [31.1471, 75.3412],
  Haryana: [29.0588, 76.0856],
  Kerala: [10.8505, 76.2711],
  Odisha: [20.9517, 85.0985],
  Jharkhand: [23.6102, 85.2799],
  Assam: [26.2006, 92.9376],
  Chhattisgarh: [21.2787, 81.8661],
  Uttarakhand: [30.0668, 79.0193],
  "Himachal Pradesh": [31.1048, 77.1734],
  Telangana: [18.1124, 79.0193],
  "Andhra Pradesh": [15.9129, 79.74],
  Goa: [15.2993, 74.124],

  // Default India center
  India: [20.5937, 78.9629],
};

// Event article interface
interface EventArticle {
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

interface EventsMapProps {
  articles: EventArticle[];
  onEventSelect?: (article: EventArticle) => void;
}

// Get coordinates for a location
function getCoordinates(location: string | null): [number, number] | null {
  if (!location) return null;

  // Check direct match
  if (CITY_COORDINATES[location]) {
    return CITY_COORDINATES[location];
  }

  // Check if location contains any known city/state
  const locationLower = location.toLowerCase();
  for (const [city, coords] of Object.entries(CITY_COORDINATES)) {
    if (locationLower.includes(city.toLowerCase())) {
      return coords;
    }
  }

  return null;
}

// Get color based on AQI impact
function getImpactColor(impact: string): string {
  if (impact.includes("Severe")) return "#dc2626"; // Red
  if (impact.includes("High")) return "#f97316"; // Orange
  if (impact.includes("Moderate")) return "#eab308"; // Yellow
  return "#22c55e"; // Green
}

// Get radius based on crowd size
function getRadius(crowd: string): number {
  if (crowd.includes("Very Large")) return 25;
  if (crowd.includes("Large")) return 20;
  if (crowd.includes("Medium")) return 15;
  return 10;
}

// Component to fit map bounds to markers
function FitBounds({ positions }: { positions: [number, number][] }) {
  const map = useMap();

  useEffect(() => {
    if (positions.length > 0) {
      const bounds = positions.map((pos) => pos as [number, number]);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 8 });
    }
  }, [positions, map]);

  return null;
}

// Format date for display
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 1) return "Just now";
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

// Get crowd number for prediction
function getCrowdNumber(crowd: string): number {
  if (crowd.includes("Very Large")) return 500000;
  if (crowd.includes("Large")) return 100000;
  if (crowd.includes("Medium")) return 10000;
  return 1000;
}

export default function EventsMap({ articles, onEventSelect }: EventsMapProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Filter articles with valid locations
  const eventsWithLocations = articles
    .map((article) => {
      const coords = getCoordinates(article.location);
      return coords ? { ...article, coordinates: coords } : null;
    })
    .filter(Boolean) as (EventArticle & { coordinates: [number, number] })[];

  // Add small random offset to prevent markers from overlapping
  const eventsWithOffset = eventsWithLocations.map((event, index) => {
    const offset = index * 0.02;
    return {
      ...event,
      coordinates: [
        event.coordinates[0] + (Math.random() - 0.5) * offset,
        event.coordinates[1] + (Math.random() - 0.5) * offset,
      ] as [number, number],
    };
  });

  if (!isMounted) {
    return (
      <div className="h-96 bg-gray-800 rounded-lg flex items-center justify-center">
        <p className="text-gray-400">Loading map...</p>
      </div>
    );
  }

  if (eventsWithLocations.length === 0) {
    return (
      <div className="h-96 bg-gray-800 rounded-lg flex items-center justify-center border border-gray-700">
        <div className="text-center">
          <p className="text-4xl mb-2">🗺️</p>
          <p className="text-gray-400">No events with locations to display</p>
        </div>
      </div>
    );
  }

  const positions = eventsWithOffset.map((e) => e.coordinates);

  return (
    <div className="rounded-lg overflow-hidden border border-gray-700">
      {/* Legend */}
      <div className="bg-gray-800 px-4 py-2 flex items-center gap-4 text-sm">
        <span className="text-gray-400">Impact Level:</span>
        <span className="flex items-center gap-1">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: "#dc2626" }}
          ></span>
          Severe
        </span>
        <span className="flex items-center gap-1">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: "#f97316" }}
          ></span>
          High
        </span>
        <span className="flex items-center gap-1">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: "#eab308" }}
          ></span>
          Moderate
        </span>
        <span className="flex items-center gap-1">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: "#22c55e" }}
          ></span>
          Low
        </span>
        <span className="text-gray-500 ml-auto">
          {eventsWithLocations.length} events on map
        </span>
      </div>

      {/* Map */}
      <MapContainer
        center={[22.5937, 78.9629]} // India center
        zoom={5}
        style={{ height: "450px", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        <FitBounds positions={positions} />

        {eventsWithOffset.map((event, idx) => (
          <CircleMarker
            key={idx}
            center={event.coordinates}
            radius={getRadius(event.potentialCrowd)}
            pathOptions={{
              color: getImpactColor(event.aqiImpact),
              fillColor: getImpactColor(event.aqiImpact),
              fillOpacity: 0.6,
              weight: 2,
            }}
          >
            <Popup>
              <div className="min-w-[250px] max-w-[300px]">
                {/* Event Type Badge */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">{event.eventType.split(" ")[0]}</span>
                  <span
                    className="px-2 py-0.5 rounded text-xs text-white"
                    style={{ backgroundColor: getImpactColor(event.aqiImpact) }}
                  >
                    {event.aqiImpact.split(" ")[1]} Impact
                  </span>
                </div>

                {/* Title */}
                <h3 className="font-bold text-sm mb-2 text-gray-800 line-clamp-2">
                  {event.title}
                </h3>

                {/* Details */}
                <div className="space-y-1 text-xs text-gray-600 mb-3">
                  <p>
                    <strong>📍 Location:</strong> {event.location}
                  </p>
                  <p>
                    <strong>👥 Crowd:</strong> {event.potentialCrowd}
                  </p>
                  <p>
                    <strong>📰 Source:</strong> {event.source}
                  </p>
                  <p>
                    <strong>🕐 Published:</strong> {formatDate(event.publishedAt)}
                  </p>
                </div>

                {/* Description */}
                {event.description && (
                  <p className="text-xs text-gray-500 mb-3 line-clamp-2">
                    {event.description}
                  </p>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  <a
                    href={`/predict?crowd=${getCrowdNumber(
                      event.potentialCrowd
                    )}&location=${encodeURIComponent(
                      event.location || "City Center"
                    )}&eventName=${encodeURIComponent(event.title.slice(0, 50))}`}
                    className="flex-1 bg-purple-600 hover:bg-purple-700 text-white text-center py-1.5 px-2 rounded text-xs font-semibold"
                  >
                    🔮 Predict AQI
                  </a>
                  <a
                    href={event.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-gray-200 hover:bg-gray-300 text-gray-800 py-1.5 px-2 rounded text-xs"
                  >
                    Read →
                  </a>
                </div>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}