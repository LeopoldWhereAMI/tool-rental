"use client";

import styles from "./Snowfall.module.css";

const snowflakes = Array.from({ length: 45 }, (_, index) => ({
  id: index,
  left: `${(index * 37) % 100}%`,
  delay: `${-((index * 7) % 20)}s`,
  duration: `${12 + ((index * 3) % 12)}s`,
  size: `${3 + ((index * 5) % 5)}px`,
  opacity: 0.3 + ((index * 7) % 6) / 10,
}));

export default function Snowfall() {
  return (
    <div className={styles.snowfall} aria-hidden="true">
      {snowflakes.map((flake) => (
        <span
          key={flake.id}
          className={styles.snowflake}
          style={{
            left: flake.left,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
          }}
        />
      ))}
    </div>
  );
}
