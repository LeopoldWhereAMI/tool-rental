import Link from "next/link";
import { PackageOpen, Plus } from "lucide-react";
import styles from "./EmptyOrders.module.css";

interface EmptyOrdersProps {
  createHref?: string;
}

export default function EmptyOrders({ createHref }: EmptyOrdersProps) {
  return (
    <div className={styles.empty}>
      <PackageOpen size={40} className={styles.icon} />
      <h2 className={styles.title}>Заказов пока нет</h2>
      <p className={styles.text}>Здесь появятся аренды этого клиента</p>
      {createHref && (
        <Link href={createHref} className={styles.button}>
          <Plus size={16} /> Оформить аренду
        </Link>
      )}
    </div>
  );
}
