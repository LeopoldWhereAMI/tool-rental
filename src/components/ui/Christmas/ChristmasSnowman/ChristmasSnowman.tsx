"use client";

import { useChristmas } from "../ChristmasProvider";
import styles from "./ChristmasSnowman.module.css";

export default function ChristmasSnowman() {
  const { enabled } = useChristmas();

  if (!enabled) return null;

  return (
    <div className={styles.snowman} aria-hidden="true">
      <svg viewBox="0 0 100 130" fill="none">
        {/* Шляпа */}
        <path d="M29 27 L34 9 L68 9 L73 29 Z" fill="#252a38" />
        <path d="M25 28 Q50 23 77 29 L77 35 Q50 31 25 35 Z" fill="#252a38" />
        <path d="M34 22 L69 22 L71 29 L32 29 Z" fill="#d93645" />

        {/* Голова */}
        <circle
          cx="50"
          cy="48"
          r="22"
          fill="#f8fbff"
          stroke="#dce5ef"
          strokeWidth="1.5"
        />

        {/* Глаза */}
        <circle cx="42" cy="43" r="2.5" fill="#252a38" />
        <circle cx="58" cy="43" r="2.5" fill="#252a38" />

        {/* Нос-морковка */}
        <path d="M49 49 L66 54 L49 57 Z" fill="#f49a36" />

        {/* Улыбка */}
        <path
          d="M42 61 Q50 68 59 60"
          stroke="#252a38"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Шарф */}
        <path d="M28 73 Q50 82 72 72 L69 82 Q50 90 31 81 Z" fill="#d93645" />
        <path d="M57 81 L68 79 L72 101 L60 104 Z" fill="#d93645" />

        {/* Тело */}
        <circle
          cx="50"
          cy="103"
          r="28"
          fill="#f8fbff"
          stroke="#dce5ef"
          strokeWidth="1.5"
        />

        {/* Пуговицы */}
        <circle cx="50" cy="91" r="2.5" fill="#374151" />
        <circle cx="50" cy="103" r="2.5" fill="#374151" />
        <circle cx="50" cy="115" r="2.5" fill="#374151" />

        {/* Руки-веточки */}
        <path
          d="M23 91 L9 82 M9 82 L5 75 M9 82 L2 86"
          stroke="#805438"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M77 91 L91 82 M91 82 L95 75 M91 82 L98 86"
          stroke="#805438"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
