import { db, isDatabaseConfigured } from "@/db/client";
import { users } from "@/db/schema";
import { authLimiter } from "@/lib/rate-limit";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSessionToken, getSessionCookieOptions } from "@/lib/session";
import { loginSchema, registerUserSchema } from "@/lib/validations";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// Real credentials auth backed by the `users` table: PBKDF2 password
// verification (src/lib/password.ts) and an HMAC-signed session token
// (src/lib/session.ts). There is no demo-role shortcut — every session here
// corresponds to a real row in the database with a real password hash.

function ipOf(request: NextRequest) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1"
  );
}

export async function POST(request: NextRequest) {
  if (!authLimiter.check(ipOf(request))) {
    return NextResponse.json(
      { error: "Too many attempts. Try again later." },
      { status: 429 },
    );
  }

  if (!isDatabaseConfigured || !db) {
    return NextResponse.json(
      { error: "Database not configured — set DATABASE_URL" },
      { status: 503 },
    );
  }

  try {
    const body = await request.json();

    if (body.action === "register") {
      const parsed = registerUserSchema.safeParse({
        name: body.name,
        email: body.email,
        password: body.password,
        role: body.role,
        organization: body.organization,
        location: body.location,
      });

      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid registration data" },
          { status: 400 },
        );
      }

      const existing = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, parsed.data.email))
        .limit(1);

      if (existing.length > 0) {
        return NextResponse.json(
          { error: "An account with this email already exists" },
          { status: 409 },
        );
      }

      const passwordHash = await hashPassword(parsed.data.password);
      const [created] = await db
        .insert(users)
        .values({
          name: parsed.data.name,
          email: parsed.data.email,
          passwordHash,
          role: parsed.data.role,
          organization: parsed.data.organization || null,
          location: parsed.data.location || null,
        })
        .returning();

      const token = await createSessionToken({
        userId: created.id,
        email: created.email,
        role: created.role,
        name: created.name,
      });

      const response = NextResponse.json({
        user: {
          id: created.id,
          name: created.name,
          email: created.email,
          role: created.role,
          walletAddress: created.walletAddress || undefined,
        },
      });
      response.cookies.set("shodenza-session", token, getSessionCookieOptions());
      response.cookies.set("shodenza-auth-role", created.role, {
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
        sameSite: "lax",
      });
      return response;
    }

    // Default: login
    const parsed = loginSchema.safeParse({
      email: body.email,
      password: body.password,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials" },
        { status: 400 },
      );
    }

    const user = await db.query.users.findFirst({
      where: eq(users.email, parsed.data.email),
    });

    if (!user || !user.passwordHash) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 },
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 },
      );
    }

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletAddress: user.walletAddress || undefined,
      },
    });
    response.cookies.set("shodenza-session", token, getSessionCookieOptions());
    response.cookies.set("shodenza-auth-role", user.role, {
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      sameSite: "lax",
    });
    return response;
  } catch (error) {
    console.error("Auth error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete("shodenza-auth-role");
  response.cookies.delete("shodenza-session");
  return response;
}
