"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider, type ThemeProviderProps } from "next-themes";
import { initConsoleFeatures } from "@/utils/consoleManager";
import { initPointerTracker } from "@/lib/pointer-tracker";
import NextTopLoader from "nextjs-toploader";
import NProgress from "nprogress";

// Suppress known React 19 dev-only false positive caused by next-themes v0.4.x
// rendering its anti-FOUC inline <script> inside ThemeProvider.
if (
  typeof window !== "undefined" &&
  process.env.NODE_ENV === "development" &&
  !(window as Window & { __nextThemesScriptWarningPatched?: boolean }).__nextThemesScriptWarningPatched
) {
  (window as Window & { __nextThemesScriptWarningPatched?: boolean }).__nextThemesScriptWarningPatched = true;
  const originalConsoleError = console.error;
  console.error = (...args: unknown[]) => {
    if (
      typeof args[0] === "string" &&
      args[0].includes("Encountered a script tag while rendering React component")
    ) {
      return;
    }
    originalConsoleError.apply(console, args);
  };
}

function InitialProgress() {
  React.useEffect(() => {
    // Ensure spinner is disabled before starting on initial load (hard refresh)
    NProgress.configure({ showSpinner: false });
    NProgress.start();
    // Quickly finish it since SSR is already loaded
    const t = setTimeout(() => {
      NProgress.done();
    }, 400);
    return () => {
      clearTimeout(t);
      NProgress.done();
    };
  }, []);
  return null;
}

export default function Provider({ children, ...props }: ThemeProviderProps) {
  React.useEffect(() => {
    initConsoleFeatures();
    initPointerTracker();
  }, []);

  return (
    <>
      <NextThemesProvider attribute="class" defaultTheme="dark" disableTransitionOnChange {...props}>
        <NextTopLoader
          color="#9ca3af"
          initialPosition={0.08}
          crawlSpeed={200}
          height={2}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={200}
          shadow="0 0 10px #9ca3af,0 0 5px #9ca3af"
          zIndex={10000}
          showAtBottom={false}
        />
        <InitialProgress />
        {children}
      </NextThemesProvider>
    </>
  );
}
