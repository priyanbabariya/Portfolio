"use client";

import { Button, type ButtonProps } from "@/components/ui/button";
import { MoonIcon, SunIcon } from "@radix-ui/react-icons";
import { useTheme } from "next-themes";
import * as React from "react";

export const ModeToggle = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ onClick, ...props }, ref) => {
    const { resolvedTheme, setTheme } = useTheme();

    const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      const next = resolvedTheme === "dark" ? "light" : "dark";
      const root = document.documentElement;
      if (
        !("startViewTransition" in document) ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        setTheme(next);
        return;
      }
      // Reveal the new theme in a circle growing out of the button.
      const box = e.currentTarget.getBoundingClientRect();
      root.style.setProperty("--reveal-x", `${box.left + box.width / 2}px`);
      root.style.setProperty("--reveal-y", `${box.top + box.height / 2}px`);
      document.startViewTransition(() => {
        root.classList.remove("light", "dark");
        root.classList.add(next);
        setTheme(next);
      });
    };

    return (
      <Button
        ref={ref}
        variant="ghost"
        type="button"
        size="icon"
        aria-label="Switch between light and dark theme"
        {...props}
        onClick={toggle}
      >
        <SunIcon className="size-[1.2rem] dark:hidden" />
        <MoonIcon className="hidden size-[1.2rem] dark:block" />
      </Button>
    );
  }
);
ModeToggle.displayName = "ModeToggle";
