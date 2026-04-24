// app/api/calendar/events/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    // Here you would typically fetch events from your database
    // For now, returning mock data
    const events = [
      {
        id: "1",
        title: "Meeting with Team",
        start: "2024-01-15T10:00:00",
        end: "2024-01-15T11:00:00",
        description: "Weekly team meeting",
        location: "Conference Room A",
      },
    ];

    return NextResponse.json({ events });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const eventData = await request.json();

    // Here you would save to your database
    // and optionally sync with Google Calendar API

    console.log("Creating event:", eventData);

    return NextResponse.json({ success: true, event: eventData });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create event" },
      { status: 500 }
    );
  }
}
