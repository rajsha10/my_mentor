import { type NextRequest, NextResponse } from "next/server"
import { findOrCreateGoogleUser } from "@/lib/auth"
import { signToken } from "@/lib/jwt"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get("code")
    const error = searchParams.get("error")

    if (error) {
      return NextResponse.redirect(`${process.env.NEXTAUTH_URL || "http://localhost:3000"}/login?error=oauth_error`)
    }

    if (!code) {
      return NextResponse.redirect(`${process.env.NEXTAUTH_URL || "http://localhost:3000"}/login?error=missing_code`)
    }

    // Exchange code for access token
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        code,
        grant_type: "authorization_code",
        redirect_uri:
          process.env.GOOGLE_REDIRECT_URI ||
          `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/auth/google/callback`,
      }),
    })

    const tokenData = await tokenResponse.json()

    if (!tokenResponse.ok) {
      console.error("Token exchange error:", tokenData)
      return NextResponse.redirect(`${process.env.NEXTAUTH_URL || "http://localhost:3000"}/login?error=token_error`)
    }

    // Get user profile from Google
    const profileResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
      },
    })

    const profile = await profileResponse.json()

    if (!profileResponse.ok) {
      console.error("Profile fetch error:", profile)
      return NextResponse.redirect(`${process.env.NEXTAUTH_URL || "http://localhost:3000"}/login?error=profile_error`)
    }

    // Find or create user in database
    const user = await findOrCreateGoogleUser({
      id: profile.id,
      email: profile.email,
      name: profile.name,
    })

    // Generate JWT token
    const token = signToken({
      userId: user._id!.toString(),
      email: user.email,
      name: user.name,
    })

    // Redirect to dashboard with token (in production, use secure cookies)
    const dashboardUrl = new URL(`${process.env.NEXTAUTH_URL || "http://localhost:3000"}/dashboard`)
    dashboardUrl.searchParams.set("token", token)

    return NextResponse.redirect(dashboardUrl.toString())
  } catch (error: any) {
    console.error("Google OAuth callback error:", error)
    return NextResponse.redirect(`${process.env.NEXTAUTH_URL || "http://localhost:3000"}/login?error=server_error`)
  }
}
