import bcrypt from "bcryptjs"
import { getDatabase } from "./mongodb"
import { ObjectId } from "mongodb"

export interface User {
  _id?: ObjectId
  name: string
  email: string
  password?: string
  authProvider: "email" | "google"
  googleId?: string
  createdAt: Date
  updatedAt: Date
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

export async function createUser(userData: Omit<User, "_id" | "createdAt" | "updatedAt">): Promise<User> {
  const db = await getDatabase()
  const users = db.collection<User>("users")

  // Check if user already exists
  const existingUser = await users.findOne({ email: userData.email })
  if (existingUser) {
    throw new Error("User already exists with this email")
  }

  const user: Omit<User, "_id"> = {
    ...userData,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const result = await users.insertOne(user as User)
  return { ...user, _id: result.insertedId }
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const db = await getDatabase()
  const users = db.collection<User>("users")
  return users.findOne({ email })
}

export async function findUserById(id: string): Promise<User | null> {
  const db = await getDatabase()
  const users = db.collection<User>("users")
  return users.findOne({ _id: new ObjectId(id) })
}

export async function findOrCreateGoogleUser(googleProfile: {
  id: string
  email: string
  name: string
}): Promise<User> {
  const db = await getDatabase()
  const users = db.collection<User>("users")

  // First try to find by Google ID
  let user = await users.findOne({ googleId: googleProfile.id })

  if (!user) {
    // Try to find by email (in case user registered with email first)
    user = await users.findOne({ email: googleProfile.email })

    if (user) {
      // Update existing user with Google ID
      await users.updateOne(
        { _id: user._id },
        {
          $set: {
            googleId: googleProfile.id,
            authProvider: "google",
            updatedAt: new Date(),
          },
        },
      )
      user.googleId = googleProfile.id
      user.authProvider = "google"
    } else {
      // Create new user
      const newUser: Omit<User, "_id"> = {
        name: googleProfile.name,
        email: googleProfile.email,
        authProvider: "google",
        googleId: googleProfile.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const result = await users.insertOne(newUser as User)
      user = { ...newUser, _id: result.insertedId }
    }
  }

  return user
}
