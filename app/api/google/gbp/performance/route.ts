import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const token = req.headers.get("authorization")?.replace("Bearer ", "");

    if (!token)
      return NextResponse.json(
        { success: false, message: "Missing token" },
        { status: 401 }
      );

    const { locationId, startDate, endDate } = await req.json();

    if (!locationId)
      return NextResponse.json(
        { success: false, message: "Missing location ID" },
        { status: 400 }
      );

    const validLocation = locationId.startsWith("locations/")
      ? locationId
      : `locations/${locationId}`;

    const body = {
      location: validLocation,
      basicRequest: {
        metricRequests: [
          { metric: "BUSINESS_IMPRESSIONS_DESKTOP_SEARCH" },
          { metric: "BUSINESS_IMPRESSIONS_MOBILE_SEARCH" },
          { metric: "BUSINESS_IMPRESSIONS_DESKTOP_MAPS" },
          { metric: "BUSINESS_IMPRESSIONS_MOBILE_MAPS" },
          { metric: "WEBSITE_CLICKS" },
          { metric: "CALL_CLICKS" },
          { metric: "DIRECTION_REQUESTS" },
        ],
        timeRange: {
          startTime: `${startDate}T00:00:00Z`,
          endTime: `${endDate}T23:59:59Z`,
        },
      },
    };

    const googleRes = await fetch(
      `https://businessprofileperformance.googleapis.com/v1/${validLocation}:fetchMetricsTimeSeries`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    const data = await googleRes.json();

    if (!googleRes.ok) {
      return NextResponse.json(
        { success: false, message: "Google Error", data },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      insights: data,
    });
  } catch (err) {
    return NextResponse.json({ success: false, error: String(err) });
  }
}
