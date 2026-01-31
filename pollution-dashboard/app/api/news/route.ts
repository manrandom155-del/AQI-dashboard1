// app/api/news/route.ts
import { NextRequest, NextResponse } from "next/server";

// ⚠️ PASTE YOUR NEWSAPI KEY HERE
const NEWS_API_KEY = process.env.NEWS_API_KEY;

// Keywords to search for events that affect air quality
const EVENT_KEYWORDS = [
  "rally India",
  "protest India",
  "procession India",
  "gathering India",
  "festival crowd India",
  "yatra India",
  "march India",
  "demonstration India",
  "bandh India",
  "strike India",
  "kumbh",
  "religious gathering India",
  "political rally India",
  "farmers protest",
  "public gathering",
];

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

// Extract location from text
function extractLocation(text: string): string | null {
  const cities = [
    "Delhi",
    "Mumbai",
    "Kolkata",
    "Chennai",
    "Bangalore",
    "Hyderabad",
    "Pune",
    "Ahmedabad",
    "Jaipur",
    "Lucknow",
    "Kanpur",
    "Nagpur",
    "Prayagraj",
    "Allahabad",
    "Varanasi",
    "Patna",
    "Bhopal",
    "Chandigarh",
    "Surat",
    "Indore",
    "Kochi",
    "Guwahati",
    "Ranchi",
    "Shimla",
    "Dehradun",
    "Agra",
    "Noida",
    "Gurgaon",
    "Gurugram",
    "Faridabad",
    "Ghaziabad",
  ];

  const states = [
    "Uttar Pradesh",
    "Maharashtra",
    "Karnataka",
    "Tamil Nadu",
    "West Bengal",
    "Rajasthan",
    "Gujarat",
    "Madhya Pradesh",
    "Bihar",
    "Punjab",
    "Haryana",
    "Kerala",
    "Odisha",
    "Jharkhand",
    "Assam",
    "Chhattisgarh",
    "Uttarakhand",
    "Himachal Pradesh",
    "Telangana",
    "Andhra Pradesh",
  ];

  const textLower = text.toLowerCase();

  for (const city of cities) {
    if (textLower.includes(city.toLowerCase())) {
      return city;
    }
  }

  for (const state of states) {
    if (textLower.includes(state.toLowerCase())) {
      return state;
    }
  }

  return null;
}

// Determine event type from text
function determineEventType(text: string): string {
  const textLower = text.toLowerCase();

  if (textLower.includes("protest") || textLower.includes("demonstration")) {
    return "🪧 Protest";
  }
  if (textLower.includes("rally") || textLower.includes("political")) {
    return "📢 Political Rally";
  }
  if (textLower.includes("procession") || textLower.includes("yatra")) {
    return "🚶 Procession";
  }
  if (
    textLower.includes("festival") ||
    textLower.includes("mela") ||
    textLower.includes("kumbh")
  ) {
    return "🎪 Festival";
  }
  if (textLower.includes("strike") || textLower.includes("bandh")) {
    return "✊ Strike/Bandh";
  }
  if (textLower.includes("march")) {
    return "🚶‍♂️ March";
  }
  if (
    textLower.includes("religious") ||
    textLower.includes("temple") ||
    textLower.includes("mosque") ||
    textLower.includes("church")
  ) {
    return "🛕 Religious Gathering";
  }
  if (textLower.includes("farmer")) {
    return "🌾 Farmers Protest";
  }

  return "👥 Public Gathering";
}

// Estimate crowd size from text
function estimateCrowd(text: string): string {
  const textLower = text.toLowerCase();

  if (
    textLower.includes("lakh") ||
    textLower.includes("million") ||
    textLower.includes("massive") ||
    textLower.includes("huge")
  ) {
    return "Very Large (100,000+)";
  }
  if (
    textLower.includes("thousand") ||
    textLower.includes("large") ||
    textLower.includes("major")
  ) {
    return "Large (10,000-100,000)";
  }
  if (textLower.includes("hundred") || textLower.includes("small")) {
    return "Small (100-1,000)";
  }

  return "Medium (1,000-10,000)";
}

// Estimate AQI impact
function estimateAQIImpact(eventType: string, crowdSize: string): string {
  if (crowdSize.includes("Very Large")) {
    return "🔴 Severe Impact (+100-200 AQI)";
  }
  if (crowdSize.includes("Large")) {
    return "🟠 High Impact (+50-100 AQI)";
  }
  if (crowdSize.includes("Medium")) {
    return "🟡 Moderate Impact (+20-50 AQI)";
  }
  return "🟢 Low Impact (+10-20 AQI)";
}

// Fetch news from NewsAPI
async function fetchNews(query: string): Promise<any[]> {
  if (!NEWS_API_KEY) {
    console.error("NewsAPI key not configured");
    return [];
  }

  try {
    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(
      query
    )}&language=en&sortBy=publishedAt&pageSize=10&apiKey=${NEWS_API_KEY}`;

    const response = await fetch(url, {
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    if (!response.ok) {
      console.error("NewsAPI error:", response.status);
      return [];
    }

    const data = await response.json();
    return data.articles || [];
  } catch (error) {
    console.error("Failed to fetch news:", error);
    return [];
  }
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const customQuery = searchParams.get("query");
  const location = searchParams.get("location");

  // Check API key
  if (!NEWS_API_KEY) {
    return NextResponse.json({
      success: false,
      error: "NewsAPI key not configured",
      message: "Please add your NewsAPI key in app/api/news/route.ts",
      articles: [],
    });
  }

  try {
    // Fetch news for multiple keywords
    const allArticles: any[] = [];
    const seenUrls = new Set<string>();

    // Use custom query or default keywords
    const queries = customQuery
      ? [customQuery]
      : location
      ? [`rally ${location}`, `protest ${location}`, `gathering ${location}`]
      : EVENT_KEYWORDS.slice(0, 5); // Limit to avoid rate limiting

    for (const query of queries) {
      const articles = await fetchNews(query);

      for (const article of articles) {
        // Skip duplicates
        if (seenUrls.has(article.url)) continue;
        seenUrls.add(article.url);

        const fullText = `${article.title || ""} ${article.description || ""}`;
        const eventType = determineEventType(fullText);
        const extractedLocation = extractLocation(fullText);
        const potentialCrowd = estimateCrowd(fullText);
        const aqiImpact = estimateAQIImpact(eventType, potentialCrowd);

        allArticles.push({
          title: article.title || "No title",
          description: article.description || "No description available",
          source: article.source?.name || "Unknown",
          url: article.url,
          publishedAt: article.publishedAt,
          imageUrl: article.urlToImage,
          eventType,
          location: extractedLocation,
          potentialCrowd,
          aqiImpact,
        });
      }
    }

    // Filter by location if strictly requested
    let filteredArticles = allArticles;
    if (location) {
      const locationLower = location.toLowerCase();
      filteredArticles = allArticles.filter((article) => {
        const titleMatch = article.title.toLowerCase().includes(locationLower);
        const descMatch = article.description.toLowerCase().includes(locationLower);
        const locMatch = article.location && article.location.toLowerCase() === locationLower;
        return titleMatch || descMatch || locMatch;
      });
    }

    // Sort by date (newest first)
    filteredArticles.sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

    // Limit to 20 articles
    const limitedArticles = filteredArticles.slice(0, 20);

    // Categorize by impact
    const severeImpact = limitedArticles.filter((a) =>
      a.aqiImpact.includes("Severe")
    );
    const highImpact = limitedArticles.filter((a) =>
      a.aqiImpact.includes("High")
    );
    const moderateImpact = limitedArticles.filter((a) =>
      a.aqiImpact.includes("Moderate")
    );

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      totalArticles: limitedArticles.length,
      summary: {
        severeImpactEvents: severeImpact.length,
        highImpactEvents: highImpact.length,
        moderateImpactEvents: moderateImpact.length,
      },
      alerts:
        severeImpact.length > 0
          ? severeImpact.map((a) => ({
              title: a.title,
              location: a.location,
              impact: a.aqiImpact,
              eventType: a.eventType,
            }))
          : [],
      articles: limitedArticles,
    });
  } catch (error) {
    console.error("News API Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch news",
        articles: [],
      },
      { status: 500 }
    );
  }
}