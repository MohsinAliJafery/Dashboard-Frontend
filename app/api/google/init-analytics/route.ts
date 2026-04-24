// app/api/google/init-analytics/route.ts
import { NextResponse } from "next/server";

export async function GET() {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!;
  // const redirectUri = encodeURIComponent(process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI_ANALYTICS!);

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI_ANALYTICS!,
    response_type: "code",
    access_type: "offline",
    prompt: "consent",
    state: "analytics",
    scope: [
      "openid",
      "email",
      "profile",
      "https://www.googleapis.com/auth/analytics.readonly",
      "https://www.googleapis.com/auth/business.manage",
    ].join(" "),
  });

  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  return NextResponse.redirect(authUrl);
}
