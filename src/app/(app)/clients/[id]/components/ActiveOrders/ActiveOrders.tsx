import OrderCard from "../OrderCard/OrderCard";
import { Clock } from "lucide-react";
import { OrderUI } from "@/types";
import styles from "./ActiveOrders.module.css";

interface ActiveOrdersProps {
  orders: OrderUI[];
}

export default function ActiveOrders({ orders }: ActiveOrdersProps) {
  return (
    <section className={styles.sectionBlock}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>
          <Clock size={20} className={styles.titleIcon} /> Активные аренды
        </h2>
        <span className={styles.badgeCount}>{orders.length} Активных</span>
      </div>
      {orders.length > 0 ? (
        <div className={styles.activeGrid}>
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} variant="active" />
          ))}
        </div>
      ) : (
        <div className={styles.empty}>Сейчас ничего не арендовано</div>
      )}
    </section>
  );
}
