"use client";

import { X } from "lucide-react";
import { Portal } from "@/components/Portal/Portal";
import { OrderDetailsUI } from "@/types";
import styles from "./ExtensionModal.module.css";

type Props = {
  items: OrderDetailsUI["order_items"];
  selectedIds: string[];
  days: number;
  discount: string;
  discountValue: number;
  amount: number;
  total: number;
  isClosing: boolean;
  isCreating: boolean;
  onToggleItem: (id: string) => void;
  onToggleAll: () => void;
  onDaysChange: (days: number) => void;
  onDiscountChange: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
};

const PRESETS = [1, 3, 7, 14];
const money = (value: number) => `${value.toLocaleString("ru-RU")} ₽`;

function dayWord(n: number) {
  const rule = new Intl.PluralRules("ru-RU").select(n);
  return rule === "one" ? "день" : rule === "few" ? "дня" : "дней";
}

export default function ExtensionModal(props: Props) {
  const { items, selectedIds, days, discount, discountValue } = props;
  const allSelected = items.length > 0 && selectedIds.length === items.length;
  const empty = selectedIds.length === 0;

  return (
    <Portal>
      <div
        className={`${styles.overlay} ${props.isClosing ? styles.closing : ""}`}
      >
        <div
          className={styles.modal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="extension-title"
        >
          <header className={styles.header}>
            <h3 id="extension-title">Продление аренды</h3>
            <button
              type="button"
              className={styles.close}
              onClick={props.onClose}
              disabled={props.isCreating}
              aria-label="Закрыть"
            >
              <X size={18} />
            </button>
          </header>

          <div className={styles.body}>
            <div className={styles.row}>
              <span className={styles.label}>
                Инструменты: {selectedIds.length} из {items.length}
              </span>
              <button
                type="button"
                className={styles.link}
                onClick={props.onToggleAll}
              >
                {allSelected ? "Снять все" : "Выбрать все"}
              </button>
            </div>

            <ul className={styles.list}>
              {items.map((item) => (
                <li key={item.id}>
                  <label className={styles.item}>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item.id)}
                      onChange={() => props.onToggleItem(item.id)}
                    />
                    <span className={styles.name}>
                      {item.is_custom
                        ? (item.custom_name ?? "Кастомная позиция")
                        : (item.inventory?.name ?? "Инструмент")}
                    </span>
                    <span className={styles.price}>
                      {money(item.price_at_time)}/сутки
                    </span>
                  </label>
                </li>
              ))}
            </ul>

            <div className={styles.fields}>
              <label className={styles.field}>
                <span className={styles.label}>Дней</span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={days}
                  onChange={(e) =>
                    props.onDaysChange(
                      Math.max(1, Math.floor(Number(e.target.value) || 1)),
                    )
                  }
                />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Скидка, ₽</span>
                <input
                  type="number"
                  min={0}
                  max={props.amount}
                  placeholder="0"
                  value={discount}
                  onChange={(e) => props.onDiscountChange(e.target.value)}
                  onBlur={() =>
                    props.onDiscountChange(
                      discountValue ? String(discountValue) : "",
                    )
                  }
                />
              </label>
            </div>

            <div className={styles.presets}>
              {PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={days === n}
                  onClick={() => props.onDaysChange(n)}
                >
                  {n} {dayWord(n)}
                </button>
              ))}
            </div>
          </div>

          <footer className={styles.footer}>
            <dl className={styles.summary}>
              <div>
                <dt>
                  Аренда за {days} {dayWord(days)}
                </dt>
                <dd>{money(props.amount)}</dd>
              </div>
              {discountValue > 0 && (
                <div className={styles.discount}>
                  <dt>Скидка</dt>
                  <dd>−{money(discountValue)}</dd>
                </div>
              )}
              <div className={styles.total}>
                <dt>К оплате</dt>
                <dd>{money(props.total)}</dd>
              </div>
            </dl>
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.secondary}
                onClick={props.onClose}
                disabled={props.isCreating}
              >
                Отмена
              </button>
              <button
                type="button"
                className={styles.primary}
                onClick={props.onSubmit}
                disabled={props.isCreating || empty}
              >
                {props.isCreating
                  ? "Продлеваем…"
                  : empty
                    ? "Выберите инструмент"
                    : "Продлить аренду"}
              </button>
            </div>
          </footer>
        </div>
      </div>
    </Portal>
  );
}
