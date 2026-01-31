// app/api/aqi/route.ts
import { NextRequest, NextResponse } from "next/server";

// ⚠️ Use the same API key as before
const API_KEY = process.env.OPENWEATHER_API_KEY; // Replace with your key!

function convertToStandardAQI(pm25: number): number {
  if (pm25 <= 12) return Math.round(pm25 * 4.17);
  if (pm25 <= 35.4) return Math.round(50 + (pm25 - 12) * 2.1);
  if (pm25 <= 55.4) return Math.round(100 + (pm25 - 35.4) * 2.5);
  if (pm25 <= 150.4) return Math.round(150 + (pm25 - 55.4) * 0.52);
  if (pm25 <= 250.4) return Math.round(200 + (pm25 - 150.4) * 1);
  return Math.round(300 + (pm25 - 250.4) * 0.66);
}

function getAQIStatus(aqi: number): {
  status: string;
  color: string;
  advice: string;
} {
  if (aqi <= 50) {
    return {
      status: "Good 😊",
      color: "green",
      advice: "Air quality is satisfactory. Enjoy outdoor activities!",
    };
  }
  if (aqi <= 100) {
    return {
      status: "Moderate 😐",
      color: "yellow",
      advice:
        "Air quality is acceptable. Sensitive people should limit outdoor exposure.",
    };
  }
  if (aqi <= 150) {
    return {
      status: "Unhealthy for Sensitive Groups 😷",
      color: "orange",
      advice:
        "Children and people with respiratory issues should reduce outdoor activities.",
    };
  }
  if (aqi <= 200) {
    return {
      status: "Unhealthy 🤢",
      color: "red",
      advice:
        "Everyone may experience health effects. Limit outdoor activities.",
    };
  }
  if (aqi <= 300) {
    return {
      status: "Very Unhealthy 🤮",
      color: "purple",
      advice: "Health alert! Everyone should avoid outdoor activities.",
    };
  }
  return {
    status: "Hazardous ☠️",
    color: "maroon",
    advice: "Emergency conditions! Stay indoors and use air purifiers.",
  };
}

export async function GET(request: NextRequest) {
  // Get lat and lng from URL parameters
  const searchParams = request.nextUrl.searchParams;
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");

  // Validate parameters
  if (!lat || !lng) {
    return NextResponse.json({
      error: "Missing lat or lng parameter",
      usage: "/api/aqi?lat=28.6139&lng=77.209",
    });
  }

  // Check API key
  if (!API_KEY || API_KEY === "631cbde58b619a66b3109ee5350af89a") {
    return NextResponse.json({
      error: "API Key not configured",
    });
  }

  try {
    // Fetch air quality data
    const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lng}&appid=${API_KEY}`;
    const response = await fetch(url);

    if (!response.ok) {
      return NextResponse.json({
        error: "Failed to fetch from OpenWeatherMap",
        status: response.status,
      });
    }

    const data = await response.json();

    // Extract components
    const components = data?.list?.[0]?.components || {};
    const pm25 = components.pm2_5 || 0;
    const pm10 = components.pm10 || 0;
    const no2 = components.no2 || 0;
    const co = components.co || 0;
    const o3 = components.o3 || 0;
    const so2 = components.so2 || 0;

    // Calculate AQI
    const aqi = convertToStandardAQI(pm25);
    const { status, color, advice } = getAQIStatus(aqi);

    // Get location name using reverse geocoding
    let locationName = "Unknown Location";
    try {
      const geoUrl = `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lng}&limit=1&appid=${API_KEY}`;
      const geoResponse = await fetch(geoUrl);
      const geoData = await geoResponse.json();
      if (geoData && geoData[0]) {
        locationName = geoData[0].name || "Unknown";
        if (geoData[0].state) {
          locationName += `, ${geoData[0].state}`;
        }
      }
    } catch (e) {
      console.error("Geocoding error:", e);
    }

    return NextResponse.json({
      success: true,
      location: {
        name: locationName,
        lat: parseFloat(lat),
        lng: parseFloat(lng),
      },
      aqi: aqi,
      status: status,
      color: color,
      advice: advice,
      pollutants: {
        pm25: Math.round(pm25 * 10) / 10,
        pm10: Math.round(pm10 * 10) / 10,
        no2: Math.round(no2 * 10) / 10,
        co: Math.round(co * 10) / 10,
        o3: Math.round(o3 * 10) / 10,
        so2: Math.round(so2 * 10) / 10,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({
      error: "Failed to fetch AQI data",
    });
  }
}
