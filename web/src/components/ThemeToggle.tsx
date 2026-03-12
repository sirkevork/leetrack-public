"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor } from "lucide-react";

export function ThemeToggle() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = React.useState(false);
    const [isOpen, setIsOpen] = React.useState(false);
    const dropdownRef = React.useRef<HTMLDivElement>(null);

    // Avoid hydration mismatch by only rendering after mount
    React.useEffect(() => {
        setMounted(true);
    }, []);

    // Close dropdown on click outside
    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    if (!mounted) {
        return <div className="w-8 h-8" />; // Placeholder to prevent layout shift
    }

    const handleSelect = (newTheme: string) => {
        setTheme(newTheme);
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`p-2 rounded-md transition-all flex items-center justify-center relative shadow-[inset_0_0_10px_rgba(255,255,255,0.02)] border border-border-subtle ${isOpen ? "bg-surface-hover text-foreground" : "hover:bg-surface-hover/50 text-muted hover:text-foreground"}`}
                aria-label="Select theme"
                title="Select Theme"
            >
                {theme === "light" && <Sun className="w-4 h-4 text-primary" />}
                {theme === "dark" && <Moon className="w-4 h-4 text-primary" />}
                {theme === "system" && <Monitor className="w-4 h-4 text-muted" />}
            </button>

            {isOpen && (
                <div className="absolute top-12 right-0 w-40 bg-surface border border-border-subtle shadow-2xl rounded-xl overflow-hidden z-[100] animate-fade-up" style={{ animationDuration: '0.2s' }}>
                    <button
                        onClick={() => handleSelect("light")}
                        className={`w-full flex items-center justify-between px-4 py-3 text-sm font-semibold transition-colors ${theme === "light" ? "bg-primary/10 text-primary" : "text-muted hover:bg-surface-hover hover:text-foreground"}`}
                    >
                        <span className="flex items-center gap-3"><Sun className="w-4 h-4" /> Light</span>
                    </button>
                    <button
                        onClick={() => handleSelect("dark")}
                        className={`w-full flex items-center justify-between px-4 py-3 text-sm font-semibold transition-colors border-y border-border-subtle/30 ${theme === "dark" ? "bg-primary/10 text-primary" : "text-muted hover:bg-surface-hover hover:text-foreground"}`}
                    >
                        <span className="flex items-center gap-3"><Moon className="w-4 h-4" /> Dark</span>
                    </button>
                    <button
                        onClick={() => handleSelect("system")}
                        className={`w-full flex items-center justify-between px-4 py-3 text-sm font-semibold transition-colors ${theme === "system" ? "bg-primary/10 text-primary" : "text-muted hover:bg-surface-hover hover:text-foreground"}`}
                    >
                        <span className="flex items-center gap-3"><Monitor className="w-4 h-4" /> System</span>
                    </button>
                </div>
            )}
        </div>
    );
}
