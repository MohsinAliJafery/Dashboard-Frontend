import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json(
        { success: false, message: "Missing access token" },
        { status: 401 }
      );
    }

    const accessToken = authHeader.replace("Bearer ", "");

    const googleRes = await fetch(
      "https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&maxResults=50",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    const data = await googleRes.json();

    if (!googleRes.ok) {
      return NextResponse.json(
        { success: false, message: data.error?.message || "Failed" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      events: data.items,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message },
      { status: 500 }
    );
  }
}
