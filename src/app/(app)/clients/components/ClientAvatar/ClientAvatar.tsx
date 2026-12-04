"use client";

import Image from "next/image";
import styles from "./ClientAvatar.module.css";

interface ClientAvatarProps {
  clientId: string;
  size?: 40 | 48;
  variant?: "table" | "card";
  blocked?: boolean;
}

export default function ClientAvatar({
  clientId,
  size = 40,
  variant = "table",
  blocked = false,
}: ClientAvatarProps) {
  const avatarUrl = `https://api.dicebear.com/9.x/croodles/png/seed=${clientId}`;

  return (
    <div
      className={`${styles.wrapper} ${styles[variant]} ${
        blocked ? styles.blocked : ""
      }`}
    >
      <Image
        src={avatarUrl}
        alt="Аватар клиента"
        width={size}
        height={size}
        className={styles.image}
      />
    </div>
  );
}
