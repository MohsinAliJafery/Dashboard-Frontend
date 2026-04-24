import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token)
      return NextResponse.json(
        { success: false, message: "Missing access token" },
        { status: 401 }
      );

    // 1️⃣ Fetch Google Business Accounts
    const accRes = await fetch(
      "https://mybusinessbusinessinformation.googleapis.com/v1/accounts",
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const accData = await accRes.json();

    if (!accData.accounts || accData.accounts.length === 0) {
      return NextResponse.json({
        success: false,
        message: "No Google Business accounts found",
      });
    }

    const accountId = accData.accounts[0].name; // e.g., accounts/12345

    // 2️⃣ Fetch Locations for that account
    const locRes = await fetch(
      `https://mybusinessbusinessinformation.googleapis.com/v1/${accountId}/locations`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const locData = await locRes.json();

    if (!locData.locations) {
      return NextResponse.json({
        success: false,
        message: "No locations found",
        raw: locData,
      });
    }

    return NextResponse.json({
      success: true,
      locations: locData.locations,
    });
  } catch (err: any) {
    console.error("GBP Location Error:", err);
    return NextResponse.json({ success: false, error: err.toString() });
  }
}
