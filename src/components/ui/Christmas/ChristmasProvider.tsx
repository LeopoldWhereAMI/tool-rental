"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import Snowfall from "./Snowfall/Snowfall";
import ChristmasLights from "./ChristmasLights/ChristmasLights";
import ChristmasSnowman from "./ChristmasSnowman/ChristmasSnowman";

type ChristmasContextValue = {
  enabled: boolean;
  toggleChristmas: () => void;
};

const ChristmasContext = createContext<ChristmasContextValue | null>(null);

const STORAGE_KEY = "christmas-theme";
const CHANGE_EVENT = "christmas-theme-change";

function getSnapshot() {
  const savedValue = localStorage.getItem(STORAGE_KEY);

  return savedValue === null || savedValue === "true";
}

function getServerSnapshot() {
  return false;
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

export function ChristmasProvider({ children }: { children: React.ReactNode }) {
  const enabled = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const toggleChristmas = () => {
    const nextValue = !getSnapshot();

    localStorage.setItem(STORAGE_KEY, String(nextValue));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };

  return (
    <ChristmasContext.Provider value={{ enabled, toggleChristmas }}>
      {enabled && (
        <>
          <Snowfall />
          <ChristmasLights />
          <ChristmasSnowman />
        </>
      )}
      {children}
    </ChristmasContext.Provider>
  );
}

export function useChristmas() {
  const context = useContext(ChristmasContext);

  if (!context) {
    throw new Error("useChristmas must be used within ChristmasProvider");
  }

  return context;
}
