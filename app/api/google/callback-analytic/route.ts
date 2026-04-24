// app/api/google/callback-analytics/route.ts
import { NextResponse } from "next/server";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(
      new URL("/analytics?error=no_code", request.url)
    );
  }

  // Exchange code for tokens
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
      client_secret: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_SECRET!,
      code,
      grant_type: "authorization_code",
      redirect_uri: process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI_ANALYTICS!,
    }),
  });

  const tokens = await tokenResponse.json();

  if (!tokens.access_token) {
    return NextResponse.redirect(
      new URL("/analytics?error=token_failed", request.url)
    );
  }

  // Get user info
  const userResponse = await fetch(
    "https://www.googleapis.com/oauth2/v2/userinfo",
    {
      headers: {
        Authorization: `Bearer ${tokens.access_token}`,
      },
    }
  );

  const user = await userResponse.json();

  // Redirect back to analytics page with tokens in hash
  const hashParams = new URLSearchParams({
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token || "",
    email: user.email || "",
    name: user.name || "",
    picture: user.picture || "",
  });

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL!;
  return NextResponse.redirect(
    `${baseUrl}/google-analytics#${hashParams.toString()}`
  );
}
