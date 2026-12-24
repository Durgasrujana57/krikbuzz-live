
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/db";
import { seedAdmin } from "@/lib/seed";
import { signToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    // Parse request JSON safely
    let body;

    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body" },
        { status: 400 }
      );
    }

    const { email, password } = body ?? {};

    // Validate input
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      password.length < 6
    ) {
      return NextResponse.json(
        {
          error: "Valid email and password (minimum 6 characters) required",
        },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Initialize database
    const db = getDb();

    // Ensure admin account exists
    seedAdmin();

    // Check whether email already exists
    const existing = db
      .prepare("SELECT id FROM users WHERE email = ?")
      .get(normalizedEmail);

    if (existing) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 }
      );
    }

    // Hash password
    const hash = await bcrypt.hash(password, 10);

    // Create fan account
    const info = db
      .prepare(
        `INSERT INTO users
         (email, password_hash, role, created_at)
         VALUES (?, ?, 'fan', ?)`
      )
      .run(normalizedEmail, hash, Date.now());

    // Generate JWT
    const token = signToken({
      userId: Number(info.lastInsertRowid),
      email: normalizedEmail,
      role: "fan",
    });

    return NextResponse.json(
      {
        message: "Registration successful",
        token,
        user: {
          email: normalizedEmail,
          role: "fan",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration API error:", error);

    return NextResponse.json(
      { error: "Registration failed. Check server logs." },
      { status: 500 }
    );
  }
}
