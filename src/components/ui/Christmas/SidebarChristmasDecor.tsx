"use client";

import { useChristmas } from "./ChristmasProvider";
import styles from "./SidebarChristmasDecor.module.css";

export default function SidebarChristmasDecor() {
  const { enabled } = useChristmas();

  if (!enabled) return null;

  return (
    <div className={styles.decor} aria-hidden="true">
      <span className={`${styles.ornament} ${styles.star}`}>✦</span>
      <span className={`${styles.ornament} ${styles.ball}`}>●</span>
      <span className={`${styles.ornament} ${styles.snowflake}`}>❄</span>
    </div>
  );
}
