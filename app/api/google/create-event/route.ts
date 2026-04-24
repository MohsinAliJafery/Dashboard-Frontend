// app/api/google/create-event/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const accessToken = authHeader.replace(/^Bearer\s+/i, "");

    if (!accessToken) {
      return NextResponse.json(
        { success: false, message: "Missing access token" },
        { status: 401 }
      );
    }

    const { summary, description, start, end, location, timeZone, guests } =
      await req.json();

    const eventBody = {
      summary,
      description,
      location,
      start: {
        dateTime: start,
        timeZone: timeZone || "America/Los_Angeles",
      },
      end: {
        dateTime: end,
        timeZone: timeZone || "America/Los_Angeles",
      },
      attendees: guests?.map((email: string) => ({ email })) || [],
      conferenceData: {
        createRequest: { requestId: `${Date.now()}` },
      },
    };

    const res = await fetch(
      "https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(eventBody),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        {
          success: false,
          message: data.error?.message || "Failed to create event",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || "Unexpected error" },
      { status: 500 }
    );
  }
}
