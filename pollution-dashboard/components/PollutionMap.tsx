// components/PollutionMap.tsx
"use client";

import { useState } from "react";
import {
  MapContainer,
  TileLayer,
  Circle,
  Popup,
  useMapEvents,
  Marker,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icon
const customIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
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

type ClickedLocation = {
  lat: number;
  lng: number;
  aqi: number | null;
  status: string;
  color: string;
  advice: string;
  locationName: string;
  pollutants: {
    pm25: number;
    pm10: number;
    no2: number;
    co: number;
  } | null;
  loading: boolean;
};

// Component to handle map clicks
function MapClickHandler({
  onLocationClick,
}: {
  onLocationClick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click: (e) => {
      onLocationClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function PollutionMap({ zones }: { zones: Zone[] }) {
  const [clickedLocation, setClickedLocation] =
    useState<ClickedLocation | null>(null);

  // Get color based on predicted AQI
  const getColor = (aqi: number): string => {
    if (aqi <= 50) return "#22c55e";
    if (aqi <= 100) return "#eab308";
    if (aqi <= 150) return "#f97316";
    if (aqi <= 200) return "#ef4444";
    return "#a855f7";
  };

  // Handle click on map
  const handleLocationClick = async (lat: number, lng: number) => {
    // Set loading state
    setClickedLocation({
      lat,
      lng,
      aqi: null,
      status: "Loading...",
      color: "gray",
      advice: "",
      locationName: "Fetching...",
      pollutants: null,
      loading: true,
    });

    try {
      // Fetch AQI for this location
      const response = await fetch(`/api/aqi?lat=${lat}&lng=${lng}`);
      const data = await response.json();

      if (data.success) {
        setClickedLocation({
          lat,
          lng,
          aqi: data.aqi,
          status: data.status,
          color: data.color,
          advice: data.advice,
          locationName: data.location.name,
          pollutants: data.pollutants,
          loading: false,
        });
      } else {
        setClickedLocation({
          lat,
          lng,
          aqi: null,
          status: "Error fetching data",
          color: "gray",
          advice: data.error || "Unknown error",
          locationName: "Unknown",
          pollutants: null,
          loading: false,
        });
      }
    } catch (error) {
      console.error("Error:", error);
      setClickedLocation({
        lat,
        lng,
        aqi: null,
        status: "Error",
        color: "gray",
        advice: "Failed to fetch data",
        locationName: "Unknown",
        pollutants: null,
        loading: false,
      });
    }
  };

  return (
    <div className="relative">
      {/* Instructions */}
      <div className="absolute top-2 left-2 z-[1000] bg-gray-800/90 text-white px-3 py-2 rounded-lg text-sm">
        👆 Click anywhere on the map to check AQI
      </div>

      <MapContainer
        center={[25.4274, 81.8592]}
        zoom={11}
        style={{ height: "500px", width: "100%", borderRadius: "8px" }}
      >
        {/* Map Background */}
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap"
        />

        {/* Click Handler */}
        <MapClickHandler onLocationClick={handleLocationClick} />

        {/* Existing Zone Circles */}
        {zones.map((zone) => (
          <Circle
            key={zone.id}
            center={[zone.lat, zone.lng]}
            radius={2000}
            pathOptions={{
              color: getColor(zone.predictedAQI),
              fillColor: getColor(zone.predictedAQI),
              fillOpacity: 0.4,
            }}
          >
            <Popup>
              <div className="text-black">
                <strong>{zone.name}</strong>
                <br />
                Current AQI: {zone.currentAQI}
                <br />
                Predicted AQI: {zone.predictedAQI}
                <br />
                Peak at: {zone.peakTime}
              </div>
            </Popup>
          </Circle>
        ))}

        {/* Clicked Location Marker */}
        {clickedLocation && (
          <Marker
            position={[clickedLocation.lat, clickedLocation.lng]}
            icon={customIcon}
          >
            <Popup>
              <div className="text-black min-w-[200px]">
                {clickedLocation.loading ? (
                  <div className="text-center py-4">
                    <div className="animate-spin text-2xl">🔄</div>
                    <p>Loading AQI data...</p>
                  </div>
                ) : (
                  <>
                    <h3 className="font-bold text-lg border-b pb-1 mb-2">
                      📍 {clickedLocation.locationName}
                    </h3>

                    {/* AQI Display */}
                    <div
                      className="text-center py-2 rounded mb-2"
                      style={{
                        backgroundColor:
                          clickedLocation.color === "green"
                            ? "#22c55e"
                            : clickedLocation.color === "yellow"
                              ? "#eab308"
                              : clickedLocation.color === "orange"
                                ? "#f97316"
                                : clickedLocation.color === "red"
                                  ? "#ef4444"
                                  : clickedLocation.color === "purple"
                                    ? "#a855f7"
                                    : "#6b7280",
                        color: "white",
                      }}
                    >
                      <div className="text-3xl font-bold">
                        {clickedLocation.aqi ?? "N/A"}
                      </div>
                      <div className="text-sm">{clickedLocation.status}</div>
                    </div>

                    {/* Pollutants */}
                    {clickedLocation.pollutants && (
                      <div className="text-xs space-y-1 mb-2">
                        <p>
                          <strong>PM2.5:</strong>{" "}
                          {clickedLocation.pollutants.pm25} µg/m³
                        </p>
                        <p>
                          <strong>PM10:</strong>{" "}
                          {clickedLocation.pollutants.pm10} µg/m³
                        </p>
                        <p>
                          <strong>NO₂:</strong> {clickedLocation.pollutants.no2}{" "}
                          µg/m³
                        </p>
                        <p>
                          <strong>CO:</strong> {clickedLocation.pollutants.co}{" "}
                          µg/m³
                        </p>
                      </div>
                    )}

                    {/* Advice */}
                    <div className="text-xs text-gray-600 border-t pt-2">
                      💡 {clickedLocation.advice}
                    </div>

                    {/* Coordinates */}
                    <div className="text-xs text-gray-400 mt-2">
                      📌 {clickedLocation.lat.toFixed(4)},{" "}
                      {clickedLocation.lng.toFixed(4)}
                    </div>
                  </>
                )}
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {/* Selected Location Info (Below Map) */}
      {clickedLocation && !clickedLocation.loading && clickedLocation.aqi && (
        <div className="mt-4 bg-gray-800 rounded-lg p-4 border border-gray-700">
          <h3 className="font-semibold text-lg mb-2">
            📍 Selected Location: {clickedLocation.locationName}
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-700 rounded p-3 text-center">
              <p className="text-gray-400 text-sm">AQI</p>
              <p
                className="text-2xl font-bold"
                style={{
                  color:
                    clickedLocation.color === "green"
                      ? "#22c55e"
                      : clickedLocation.color === "yellow"
                        ? "#eab308"
                        : clickedLocation.color === "orange"
                          ? "#f97316"
                          : clickedLocation.color === "red"
                            ? "#ef4444"
                            : "#a855f7",
                }}
              >
                {clickedLocation.aqi}
              </p>
            </div>
            <div className="bg-gray-700 rounded p-3 text-center">
              <p className="text-gray-400 text-sm">PM2.5</p>
              <p className="text-2xl font-bold">
                {clickedLocation.pollutants?.pm25}
              </p>
            </div>
            <div className="bg-gray-700 rounded p-3 text-center">
              <p className="text-gray-400 text-sm">PM10</p>
              <p className="text-2xl font-bold">
                {clickedLocation.pollutants?.pm10}
              </p>
            </div>
            <div className="bg-gray-700 rounded p-3 text-center">
              <p className="text-gray-400 text-sm">NO₂</p>
              <p className="text-2xl font-bold">
                {clickedLocation.pollutants?.no2}
              </p>
            </div>
          </div>
          <p className="text-sm text-gray-400 mt-3">
            💡 {clickedLocation.advice}
          </p>
        </div>
      )}
    </div>
  );
}
