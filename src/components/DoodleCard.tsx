import React from "react";
import { cn } from "../lib/utils";

// Subtle grid/doodle SVG pattern
const doodlePatterns = {
  dots: "data:image/svg+xml,%3Csvg width='20' height='20' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='2' cy='2' r='2' fill='%23ffffff' fill-opacity='0.1'/%3E%3C/svg%3E",
  waves: "data:image/svg+xml,%3Csvg width='40' height='10' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 5 Q 10 0, 20 5 T 40 5' fill='none' stroke='%23ffffff' stroke-width='1.5' stroke-opacity='0.08'/%3E%3C/svg%3E",
  zigzag: "data:image/svg+xml,%3Csvg width='20' height='20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10 L 10 0 L 20 10 L 30 0' fill='none' stroke='%23ffffff' stroke-width='1' stroke-opacity='0.1'/%3E%3C/svg%3E",
  cross: "data:image/svg+xml,%3Csvg width='24' height='24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M10 12h4M12 10v4' stroke='%23ffffff' stroke-width='1.5' stroke-opacity='0.1'/%3E%3C/svg%3E"
};

interface DoodleCardProps extends React.HTMLAttributes<HTMLDivElement> {
  pattern?: keyof typeof doodlePatterns;
  tintColor?: string;
}

export function DoodleCard({ 
  className, 
  children, 
  pattern = "dots", 
  tintColor = "bg-bg-elev/40",
  ...props 
}: DoodleCardProps) {
  return (
    <div 
      className={cn("relative overflow-hidden rounded-3 border border-rule", tintColor, className)} 
      {...props}
    >
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: `url("${doodlePatterns[pattern]}")` }}
      />
      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </div>
  );
}
