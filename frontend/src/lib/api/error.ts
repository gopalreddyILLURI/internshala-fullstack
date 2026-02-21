import { AxiosError } from "axios";
import { NextResponse } from "next/server";

export function toApiErrorResponse(error: unknown) {
  if (error instanceof AxiosError) {
    const status = error.response?.status ?? 500;
    const message =
      (error.response?.data as { message?: string } | undefined)?.message || "Request failed";

    return NextResponse.json({ success: false, message }, { status });
  }

  return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
}
