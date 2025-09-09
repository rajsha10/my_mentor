import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    // Get Google OAuth client credentials from environment
    const clientId = process.env.GOOGLE_CLIENT_ID
    const redirectUri =
      process.env.GOOGLE_REDIRECT_URI ||
      `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/auth/google/callback`

    if (!clientId) {
      return NextResponse.json({ error: "Google OAuth not configured" }, { status: 500 })
    }

    // Build Google OAuth URL
    const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth")
    googleAuthUrl.searchParams.set("client_id", clientId)
    googleAuthUrl.searchParams.set("redirect_uri", redirectUri)
    googleAuthUrl.searchParams.set("response_type", "code")
    googleAuthUrl.searchParams.set("scope", "openid email profile")
    googleAuthUrl.searchParams.set("access_type", "offline")

    // Redirect to Google OAuth
    return NextResponse.redirect(googleAuthUrl.toString())
  } catch (error: any) {
    console.error("Google OAuth initiation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
