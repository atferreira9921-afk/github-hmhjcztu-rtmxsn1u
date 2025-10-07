import { ReactNode } from "react";
import { ProfileSelector } from "@/components/ProfileSelector";

interface HeaderProps {
  title?: string;
  subtitle?: string;
  children?: ReactNode;
  showProfileSelector?: boolean;
  variant?: "default" | "gradient";
}

export function Header({ 
  title, 
  subtitle, 
  children, 
  showProfileSelector = true,
  variant = "default" 
}: HeaderProps) {
  if (variant === "gradient") {
    return (
      <header className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground p-6">
        <div className="max-w-md mx-auto space-y-4">
          {children}
          {showProfileSelector && (
            <div className="bg-white/10 rounded-lg p-2">
              <ProfileSelector />
            </div>
          )}
        </div>
      </header>
    );
  }

  return (
    <header className="bg-card border-b p-4">
      <div className="max-w-md mx-auto space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            {title && <h1 className="text-2xl font-bold text-foreground">{title}</h1>}
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          {children}
        </div>
        {showProfileSelector && (
          <div className="pt-2">
            <ProfileSelector />
          </div>
        )}
      </div>
    </header>
  );
}
