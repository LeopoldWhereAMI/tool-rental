"use client";

import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { useChristmas } from "@/components/ui/Christmas/ChristmasProvider";
import styles from "./AddButton.module.css";

type AddButtonProps = {
  children: React.ReactNode;
} & ({ href: string; onClick?: never } | { onClick: () => void; href?: never });

export default function AddButton({ children, href, onClick }: AddButtonProps) {
  const { enabled } = useChristmas();
  const className = `${styles.btn} ${enabled ? styles.xmas : ""}`;

  const content = (
    <>
      {enabled ? (
        <span className={styles.bell}>🔔</span>
      ) : (
        <PlusCircle size={18} />
      )}
      <span>{children}</span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className={className} onClick={onClick}>
      {content}
    </button>
  );
}
