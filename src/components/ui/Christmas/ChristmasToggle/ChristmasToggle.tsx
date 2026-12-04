"use client";

import { TreePine } from "lucide-react";
import { useChristmas } from "../ChristmasProvider";
import styles from "./ChristmasToggle.module.css";

export default function ChristmasToggle() {
  const { enabled, toggleChristmas } = useChristmas();

  return (
    <button
      type="button"
      className={`${styles.toggle} ${enabled ? styles.active : ""}`}
      onClick={toggleChristmas}
      title={
        enabled
          ? "Выключить новогоднее оформление"
          : "Включить новогоднее оформление"
      }
      aria-label={
        enabled
          ? "Выключить новогоднее оформление"
          : "Включить новогоднее оформление"
      }
      aria-pressed={enabled}
    >
      <TreePine size={18} />
    </button>
  );
}
