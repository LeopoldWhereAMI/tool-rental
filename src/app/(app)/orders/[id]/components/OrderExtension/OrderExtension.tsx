"use client";

import { OrderDetailsUI } from "@/types";
import { useState } from "react";
import { toast } from "sonner";
import { useOrderStatusInfo } from "@/hooks/useOrderStatusInfo";
import { payOrderExtensions } from "@/services/orderExtensionService";
import ExtensionModal from "./ExtensionModal/ExtensionModal";
import styles from "./OrderExtension.module.css";

type OrderExtensionProps = {
  order: OrderDetailsUI;
  onExtensionCreated?: (
    extension: OrderDetailsUI["extensions"][number],
  ) => void;
  onExtensionUpdated?: (
    extension: OrderDetailsUI["extensions"][number],
  ) => void;
};

export default function OrderExtension({
  order,
  onExtensionCreated,
}: OrderExtensionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const { isCompleted, isOverdue } = useOrderStatusInfo(order);
  const [days, setDays] = useState(1);
  const [discount, setDiscount] = useState("");
  const [selectedOrderItemIds, setSelectedOrderItemIds] = useState<string[]>(
    [],
  );

  const [isCreating, setIsCreating] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  const [createdExtensions, setCreatedExtensions] = useState<
    OrderDetailsUI["extensions"]
  >([]);

  const availableItems = order.order_items;

  const selectedItems = availableItems.filter((item) =>
    selectedOrderItemIds.includes(item.id),
  );

  const extensionAmount = selectedItems.reduce(
    (sum, item) => sum + item.price_at_time * days,
    0,
  );

  const discountValue = Math.min(
    Math.max(Math.floor(Number(discount) || 0), 0),
    extensionAmount,
  );
  const extensionTotal = extensionAmount - discountValue;

  const allSelected =
    availableItems.length > 0 &&
    selectedOrderItemIds.length === availableItems.length;

  const handleOpen = () => {
    setIsClosing(false);

    setSelectedOrderItemIds(availableItems.map((item) => item.id));

    setDays(1);
    setIsOpen(true);
    setDiscount("");
  };

  const handleClose = () => {
    setIsClosing(true);

    setTimeout(() => {
      setIsOpen(false);
      setIsClosing(false);
    }, 200);
  };

  const handleToggleItem = (itemId: string) => {
    setSelectedOrderItemIds((current) =>
      current.includes(itemId)
        ? current.filter((id) => id !== itemId)
        : [...current, itemId],
    );
  };

  const handleToggleAll = () => {
    if (allSelected) {
      setSelectedOrderItemIds([]);
      return;
    }

    setSelectedOrderItemIds(availableItems.map((item) => item.id));
  };

  const handleCreateExtension = async () => {
    if (isCreating) return;

    if (selectedOrderItemIds.length === 0) {
      toast.error("Выберите хотя бы одну позицию");
      return;
    }

    setIsCreating(true);

    try {
      const response = await fetch(`/api/orders/${order.id}/extensions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          days,
          orderItemIds: selectedOrderItemIds,
          discount: discountValue,
        }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error);
      }

      const extensions = result.data.extensions;

      const extensionsUI: OrderDetailsUI["extensions"] = extensions.map(
        (extension: {
          id: string;
          days: number;
          amount: number | string;
          paidAmount: number | string;
          createdAt: string;
          orderItemId: string;
        }) => ({
          id: extension.id,
          days: extension.days,
          amount: Number(extension.amount),
          paid_amount: Number(extension.paidAmount),
          created_at: extension.createdAt,
          order_item_id: extension.orderItemId,
        }),
      );

      handleClose();

      setTimeout(() => {
        setCreatedExtensions(extensionsUI);
      }, 200);
    } catch (error) {
      console.error("Ошибка продления:", error);

      toast.error(
        error instanceof Error ? error.message : "Не удалось продлить аренду",
      );
    } finally {
      setIsCreating(false);
    }
  };

  const createdExtensionsAmount = createdExtensions.reduce(
    (sum, extension) => sum + extension.amount,
    0,
  );

  const handlePayNow = async () => {
    if (createdExtensions.length === 0 || isPaying) return;

    setIsPaying(true);

    try {
      for (const extension of createdExtensions) {
        if (extension.amount <= 0) continue;

        await payOrderExtensions({
          orderId: order.id,
          extensionId: extension.id,
          amount: extension.amount,
          orderNumber: order.order_number,
        });
      }

      toast.success(`Продление оплачено: ${createdExtensionsAmount} ₽`);

      for (const extension of createdExtensions) {
        onExtensionCreated?.({
          ...extension,
          paid_amount: extension.amount,
        });
      }

      setCreatedExtensions([]);
    } catch (error) {
      console.error("Ошибка оплаты продлений:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Не удалось оплатить продления",
      );
    } finally {
      setIsPaying(false);
    }
  };

  const handlePayLater = () => {
    for (const extension of createdExtensions) {
      onExtensionCreated?.(extension);
    }

    setCreatedExtensions([]);
  };

  const isExtensionDisabled = isCompleted || isOverdue;

  return (
    <div className={styles.extension}>
      <button
        type="button"
        className={styles.openButton}
        onClick={handleOpen}
        disabled={isExtensionDisabled}
        title={
          isCompleted
            ? "Нельзя продлить завершённый заказ"
            : isOverdue
              ? "Нельзя продлить просроченный заказ"
              : undefined
        }
      >
        {isCompleted
          ? "Заказ завершён"
          : isOverdue
            ? "Заказ просрочен"
            : "Продлить аренду"}
      </button>

      {isOpen && (
        <ExtensionModal
          items={availableItems}
          selectedIds={selectedOrderItemIds}
          days={days}
          discount={discount}
          discountValue={discountValue}
          amount={extensionAmount}
          total={extensionTotal}
          isClosing={isClosing}
          isCreating={isCreating}
          onToggleItem={handleToggleItem}
          onToggleAll={handleToggleAll}
          onDaysChange={setDays}
          onDiscountChange={setDiscount}
          onClose={handleClose}
          onSubmit={handleCreateExtension}
        />
      )}

      {createdExtensions.length > 0 && (
        <div className={styles.created}>
          <h3 className={styles.createdTitle}>Продление создано</h3>

          <p className={styles.createdText}>
            Позиций: <strong>{createdExtensions.length}</strong>
          </p>

          <p className={styles.createdText}>
            Сумма продления: <strong>{createdExtensionsAmount} ₽</strong>
          </p>

          <div className={styles.createdActions}>
            <button
              type="button"
              className={styles.payButton}
              onClick={handlePayNow}
              disabled={isPaying}
            >
              {isPaying ? "Оплата..." : "Оплатить сейчас"}
            </button>

            <button
              type="button"
              className={styles.laterButton}
              onClick={handlePayLater}
              disabled={isPaying}
            >
              Оплатить позже
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
