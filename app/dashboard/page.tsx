"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ThemeToggle } from "@/components/theme-toggle"
import { motion } from "framer-motion"
import { BookOpen, BarChart3, LogOut } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

interface UserProfile {
  _id: string
  name: string
  email: string
  authProvider: "email" | "google"
  createdAt: string
  updatedAt: string
}

export default function DashboardPage() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    // Check for token from OAuth callback
    const tokenFromUrl = searchParams.get("token")
    if (tokenFromUrl) {
      localStorage.setItem("auth_token", tokenFromUrl)
      // Clean up URL
      window.history.replaceState({}, document.title, "/dashboard")
    }

    // Get token from localStorage
    const token = localStorage.getItem("auth_token")
    if (!token) {
      router.push("/login")
      return
    }

    // Fetch user profile
    fetchUserProfile(token)
  }, [router, searchParams])

  const fetchUserProfile = async (token: string) => {
    try {
      const response = await fetch("/api/profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setUser(data.user)
      } else {
        // Token is invalid, redirect to login
        localStorage.removeItem("auth_token")
        router.push("/login")
      }
    } catch (error) {
      console.error("Failed to fetch user profile:", error)
      localStorage.removeItem("auth_token")
      router.push("/login")
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("auth_token")
    router.push("/")
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background theme-transition flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-background theme-transition">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="font-heading text-2xl font-bold text-primary">My Mentor</h1>
            <div className="hidden md:flex items-center space-x-2 text-sm text-muted-foreground">
              <LogOut className="h-4 w-4" />
              <span>{user.name}</span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <ThemeToggle />
            <Button variant="outline" size="sm" onClick={handleLogout} className="rounded-full bg-transparent">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h2 className="font-heading text-4xl font-bold text-foreground mb-4">Hello, {user.name.split(" ")[0]}!</h2>
          <p className="text-xl text-muted-foreground">
            Welcome to your AI-powered learning dashboard. Ready to start your study session?
          </p>
        </motion.div>

        {/* Feature Cards */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: LogOut,
              title: "Ask Mentor",
              description: "Get instant answers and explanations from your AI tutor on any topic",
              color: "text-primary",
              bgColor: "bg-primary/10",
              comingSoon: true,
            },
            {
              icon: BookOpen,
              title: "Upload Notes",
              description: "Transform your study materials into interactive AI-powered learning sessions",
              color: "text-secondary",
              bgColor: "bg-secondary/10",
              comingSoon: true,
            },
            {
              icon: BarChart3,
              title: "Progress Tracker",
              description: "Monitor your learning progress and identify areas for improvement",
              color: "text-accent",
              bgColor: "bg-accent/10",
              comingSoon: true,
            },
          ].map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
            >
              <Card className="h-full border-2 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden">
                {feature.comingSoon && (
                  <div className="absolute top-4 right-4 bg-accent text-accent-foreground text-xs px-2 py-1 rounded-full font-medium">
                    Coming Soon
                  </div>
                )}

                <CardHeader className="pb-4">
                  <div className={`inline-flex p-4 rounded-full ${feature.bgColor} ${feature.color} mb-4`}>
                    <feature.icon className="h-8 w-8" />
                  </div>
                  <CardTitle className="font-heading text-2xl font-semibold text-foreground">{feature.title}</CardTitle>
                </CardHeader>

                <CardContent>
                  <CardDescription className="text-muted-foreground text-balance mb-6">
                    {feature.description}
                  </CardDescription>

                  <Button
                    className="w-full"
                    variant={feature.comingSoon ? "secondary" : "default"}
                    disabled={feature.comingSoon}
                  >
                    {feature.comingSoon ? "Coming Soon" : "Get Started"}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-12"
        >
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="font-heading text-2xl font-semibold text-foreground">
                Your Learning Journey
              </CardTitle>
              <CardDescription>Track your progress and achievements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-3">
                <div className="text-center space-y-2">
                  <div className="text-3xl font-bold text-primary">0</div>
                  <div className="text-sm text-muted-foreground">Questions Asked</div>
                </div>
                <div className="text-center space-y-2">
                  <div className="text-3xl font-bold text-secondary">0</div>
                  <div className="text-sm text-muted-foreground">Notes Uploaded</div>
                </div>
                <div className="text-center space-y-2">
                  <div className="text-3xl font-bold text-accent">0</div>
                  <div className="text-sm text-muted-foreground">Study Sessions</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  )
}
