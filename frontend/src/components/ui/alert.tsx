import * as React from "react";
import { cn } from "@/lib/utils";

function Alert({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { variant?: "default" | "destructive" | "success" }) {
  return (
    <div
      className={cn(
        "w-full rounded-md border px-4 py-3 text-sm",
        variant === "destructive" && "border-red-300 bg-red-50 text-red-700",
        variant === "success" && "border-emerald-300 bg-emerald-50 text-emerald-700",
        variant === "default" && "border-input bg-background text-foreground",
        className
      )}
      role="alert"
      {...props}
    />
  );
}

export { Alert };
