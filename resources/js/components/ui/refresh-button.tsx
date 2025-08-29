import * as React from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface RefreshButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  onRefresh: () => void;
  size?: "sm" | "md" | "lg";
}

export function RefreshButton({
  isLoading = false,
  onRefresh,
  size = "md",
  className,
  ...props
}: RefreshButtonProps) {
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-9 w-9",
    lg: "h-10 w-10",
  };

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={onRefresh}
      disabled={isLoading}
      className={cn(sizeClasses[size], className)}
      {...props}
    >
      <RefreshCw
        className={cn(
          "h-4 w-4",
          isLoading && "animate-spin"
        )}
      />
      <span className="sr-only">Refresh data</span>
    </Button>
  );
}