import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/constants";
import { serverApi } from "@/lib/api/server";
import { toApiErrorResponse } from "@/lib/api/error";

function unauthorized() {
  return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) return unauthorized();

  try {
    const { id } = await params;
    const response = await serverApi.get(`/api/v1/tasks/${id}`, {
      headers: { "x-access-token": token }
    });

    return NextResponse.json(response.data, { status: 200 });
  } catch (error) {
    return toApiErrorResponse(error);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) return unauthorized();

  try {
    const { id } = await params;
    const body = await request.json();
    const response = await serverApi.patch(`/api/v1/tasks/${id}`, body, {
      headers: { "x-access-token": token }
    });

    return NextResponse.json(response.data, { status: 200 });
  } catch (error) {
    return toApiErrorResponse(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) return unauthorized();

  try {
    const { id } = await params;
    await serverApi.delete(`/api/v1/tasks/${id}`, {
      headers: { "x-access-token": token }
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return toApiErrorResponse(error);
  }
}
