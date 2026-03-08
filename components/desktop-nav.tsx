"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Dumbbell, PlayCircle, TrendingUp, UtensilsCrossed, BookOpen, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/workout-plans", icon: Dumbbell, label: "Workout Plans" },
  { href: "/workout/start", icon: PlayCircle, label: "Start Workout" },
  { href: "/exercises", icon: BookOpen, label: "Exercises" },
  { href: "/progress", icon: TrendingUp, label: "Progress" },
  { href: "/nutrition", icon: UtensilsCrossed, label: "Nutrition" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export function DesktopNav() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col w-56 border-r border-border bg-card min-h-screen sticky top-0">
      <div className="p-4 border-b border-border">
        <span className="font-bold text-lg text-primary">Fitness Buddy</span>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
