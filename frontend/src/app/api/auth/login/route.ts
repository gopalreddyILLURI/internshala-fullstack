import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/constants";
import { serverApi } from "@/lib/api/server";
import { toApiErrorResponse } from "@/lib/api/error";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const response = await serverApi.post("/api/v1/auth/login", body);
    const token = response.data?.data?.token;

    if (!token) {
      return NextResponse.json({ success: false, message: "Invalid auth response" }, { status: 500 });
    }

    (await cookies()).set({
      name: AUTH_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24
    });

    return NextResponse.json(
      {
        success: true,
        message: "Login successful",
        data: { user: response.data?.data?.user }
      },
      { status: 200 }
    );
  } catch (error) {
    return toApiErrorResponse(error);
  }
}
