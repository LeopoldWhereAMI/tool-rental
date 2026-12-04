"use client";

import { useChristmas } from "../ChristmasProvider";
import styles from "./ChristmasHat.module.css";

export default function ChristmasHat() {
  const { enabled } = useChristmas();

  if (!enabled) return null;

  return (
    <svg className={styles.hat} viewBox="0 0 40 32" aria-hidden="true">
      <path d="M5 25 C9 12 20 3 34 3 C29 12 30 19 36 24 Z" fill="#d93645" />
      <path
        d="M4 24 C12 20 27 20 36 24 C40 27 37 31 33 31 C23 27 12 29 6 30 C1 30 1 26 4 24Z"
        fill="#fff"
      />
      <circle cx="34" cy="4" r="5" fill="#fff" />
    </svg>
  );
}
