"use client";

import Link from "next/link";
import { PlusCircle } from "lucide-react";
import styles from "./AddButton.module.css";

type AddButtonProps = {
  children: React.ReactNode;
} & ({ href: string; onClick?: never } | { onClick: () => void; href?: never });

export default function AddButton({ children, href, onClick }: AddButtonProps) {
  const content = (
    <>
      <PlusCircle size={18} />
      <span>{children}</span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={styles.btn}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className={styles.btn} onClick={onClick}>
      {content}
    </button>
  );
}
