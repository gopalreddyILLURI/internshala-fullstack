import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/constants";
import { serverApi } from "@/lib/api/server";
import { toApiErrorResponse } from "@/lib/api/error";

function unauthorized() {
  return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
}

export async function GET(request: NextRequest) {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) return unauthorized();

  try {
    const status = request.nextUrl.searchParams.get("status");
    const response = await serverApi.get("/api/v1/tasks", {
      headers: { "x-access-token": token },
      params: status ? { status } : undefined
    });

    return NextResponse.json(response.data, { status: 200 });
  } catch (error) {
    return toApiErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) return unauthorized();

  try {
    const body = await request.json();
    const response = await serverApi.post("/api/v1/tasks", body, {
      headers: { "x-access-token": token }
    });

    return NextResponse.json(response.data, { status: 201 });
  } catch (error) {
    return toApiErrorResponse(error);
  }
}
