// app/api/google/callback/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");

  if (!code) {
    const err = url.searchParams.get("error") || "Missing code";
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/calendar?error=${encodeURIComponent(err)}`
    );
  }

  try {
    const body = new URLSearchParams({
      code,
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
      client_secret: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_SECRET!,
      redirect_uri: process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI!,
      grant_type: "authorization_code",
    });

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });

    const tokens = await tokenRes.json();

    if (!tokenRes.ok) {
      throw new Error(tokens.error_description || "Failed to exchange code");
    }

    // Optionally fetch Google profile (email, name, picture)
    const userInfo = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      }
    )
      .then((r) => r.json())
      .catch(() => ({}));

    // Redirect to /calendar and pass tokens in URL hash
    const hash = new URLSearchParams({
      access_token: tokens.access_token || "",
      refresh_token: tokens.refresh_token || "",
      expires_in: String(tokens.expires_in || ""),
      email: userInfo.email || "",
      name: userInfo.name || "",
      picture: userInfo.picture || "",
      id_token: tokens.id_token || "",
    }).toString();

    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/calendar#${hash}`
    );
  } catch (e: any) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/calendar?error=${encodeURIComponent(e.message)}`
    );
  }
}
