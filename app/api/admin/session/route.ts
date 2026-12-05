import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_DURATION_SECONDS,
  createAdminSessionToken,
  isMatchingAdminPassword,
  isValidAdminSessionToken,
} from "@/lib/auth/admin-session";

export const runtime = "nodejs";

const cookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({
      authenticated: isValidAdminSessionToken(
        request.cookies.get(ADMIN_SESSION_COOKIE)?.value,
      ),
    });
  } catch (error) {
    console.error("Admin session configuration is invalid.", error);
    return NextResponse.json(
      { error: "Admin authentication is not configured." },
      { status: 503 },
    );
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const password =
    typeof body === "object" &&
    body !== null &&
    "password" in body &&
    typeof body.password === "string"
      ? body.password
      : null;
  if (password === null) {
    return NextResponse.json({ error: "Password is required." }, { status: 400 });
  }
  if (!process.env.ADMIN_PASSWORD) {
    return NextResponse.json(
      { error: "Admin authentication is not configured." },
      { status: 503 },
    );
  }

  try {
    if (!isMatchingAdminPassword(password)) {
      return NextResponse.json({ error: "Invalid password." }, { status: 401 });
    }

    const expiresAt = Date.now() + ADMIN_SESSION_DURATION_SECONDS * 1000;
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set(
      ADMIN_SESSION_COOKIE,
      createAdminSessionToken(expiresAt),
      {
        ...cookieOptions,
        maxAge: ADMIN_SESSION_DURATION_SECONDS,
      },
    );
    return response;
  } catch (error) {
    console.error("Admin session configuration is invalid.", error);
    return NextResponse.json(
      { error: "Admin authentication is not configured." },
      { status: 503 },
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    ...cookieOptions,
    maxAge: 0,
  });
  return response;
}
