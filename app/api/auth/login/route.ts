
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/db";
import { seedAdmin } from "@/lib/seed";
import { signToken } from "@/lib/auth";

type User = {
  id: number;
  email: string;
  password_hash: string;
  role: "fan" | "admin";
};

export async function POST(req: Request) {
  try {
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

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        { error: "Valid email and password required" },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const db = getDb();

    // Create admin account if it does not exist
    seedAdmin();

    const user = db
      .prepare(
        "SELECT id, email, password_hash, role FROM users WHERE email = ?"
      )
      .get(normalizedEmail) as User | undefined;

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return NextResponse.json({
      message: "Login successful",
      token,
      user: {
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login API error:", error);

    return NextResponse.json(
      { error: "Login failed. Check server logs." },
      { status: 500 }
    );
  }
}
