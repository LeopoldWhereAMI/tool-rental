"use client";

import styles from "./ChristmasLights.module.css";
import { useChristmas } from "../ChristmasProvider";

const lights = Array.from({ length: 28 }, (_, index) => ({
  id: index,
  delay: `${(index % 7) * 0.3}s`,
}));

export default function ChristmasLights() {
  const { enabled } = useChristmas();

  if (!enabled) return null;

  return (
    <div className={styles.lights} aria-hidden="true">
      {lights.map((light) => (
        <span
          key={light.id}
          className={styles.bulb}
          style={{ animationDelay: light.delay }}
        />
      ))}
    </div>
  );
}
