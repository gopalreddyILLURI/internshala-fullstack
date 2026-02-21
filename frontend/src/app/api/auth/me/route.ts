import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/constants";
import { serverApi } from "@/lib/api/server";
import { toApiErrorResponse } from "@/lib/api/error";

export async function GET() {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const response = await serverApi.get("/api/v1/auth/me", {
      headers: { "x-access-token": token }
    });

    return NextResponse.json(response.data, { status: 200 });
  } catch (error) {
    return toApiErrorResponse(error);
  }
}
