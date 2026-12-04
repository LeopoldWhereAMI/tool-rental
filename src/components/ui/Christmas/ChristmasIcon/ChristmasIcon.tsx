"use client";

import { useChristmas } from "../ChristmasProvider";
import styles from "./ChristmasIcon.module.css";

type ChristmasIconProps = {
  icon: string;
};

export default function ChristmasIcon({ icon }: ChristmasIconProps) {
  const { enabled } = useChristmas();

  if (!enabled) return null;

  return (
    <span className={styles.icon} aria-hidden="true">
      {icon}
    </span>
  );
}
