import { NextResponse } from "next/server";

export async function GET() {
  // Mock data representing different zones in the city (e.g., Prayagraj for Kumbh Mela context)
  const zones = [
    {
      id: "1",
      name: "Sangam Ghat",
      currentAQI: 185,
      predictedAQI: 245,
      peakTime: "16:00",
      lat: 25.4358,
      lng: 81.8813,
    },
    {
      id: "2",
      name: "Civil Lines",
      currentAQI: 120,
      predictedAQI: 155,
      peakTime: "18:00",
      lat: 25.45,
      lng: 81.84,
    },
    {
      id: "3",
      name: "Naini Industrial Area",
      currentAQI: 210,
      predictedAQI: 310,
      peakTime: "14:00",
      lat: 25.4,
      lng: 81.86,
    },
    {
      id: "4",
      name: "Jhusi",
      currentAQI: 95,
      predictedAQI: 115,
      peakTime: "10:00",
      lat: 25.42,
      lng: 81.92,
    },
  ];

  // Generate diversions based on the zone data
  const diversions = [
    {
      id: "d1",
      action: "Divert Heavy Vehicles",
      zone: "Naini Industrial Area",
      timeWindow: "12:00 - 18:00",
      priority: "high",
    },
    {
      id: "d2",
      action: "Restrict Private Cars",
      zone: "Sangam Ghat",
      timeWindow: "14:00 - 20:00",
      priority: "medium",
    },
  ];

  return NextResponse.json({
    zones,
    diversions,
    lastUpdated: new Date().toISOString(),
  });
}
