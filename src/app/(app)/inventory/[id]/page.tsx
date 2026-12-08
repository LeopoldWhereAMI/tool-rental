"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { useInventoryItem } from "@/hooks/useInventoryItem";
import { resetMaintenanceCounter } from "@/services/inventoryService";
import {
  calculateDaysInWork,
  validateStatus,
  validateCategory,
} from "@/helpers";

import ErrorBlock from "@/components/ui/ErrorBlock/ErrorBlock";
import MaintenanceConfirmModal from "@/components/ui/MyModal/MaintenanceConfirmModal";
import {
  ClipboardList,
  ImageIcon,
  Pencil,
  Settings,
  TrendingUp,
  WrenchIcon,
} from "lucide-react";
import ItemDetailsList from "@/components/Inventory/ItemDetailsList/ItemDetailsList";
import MaintenanceProgress from "@/components/MaintenanceProgress/MaintenanceProgress";
import ItemRentalHistory from "@/components/Inventory/ItemRentalHistory/ItemRentalHistory";
import PageContainer from "@/components/PageContainer/PageContainer";
import Breadcrumbs from "@/components/ui/Breadcrumbs/Breadcrumbs";
import Image from "next/image";
import Calendar from "@/components/calendar/Calendar";
import styles from "./page.module.css";
import Spinner from "@/components/ui/Spinner/Spinner";

export default function InventoryItemPage() {
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [isTall, setIsTall] = useState(false);

  const params = useParams();
  const id = params.id as string;

  const { item, loading, error, mutate } = useInventoryItem(id);

  const breadcrumbItems = useMemo(
    () => [
      { label: "Инвентарь", href: "/inventory" },
      {
        label: item?.category
          ? validateCategory(item.category)
          : "Без категории",
      },
      { label: item?.name || "Загрузка..." },
    ],
    [item],
  );

  const handleResetTO = async () => {
    setIsResetting(true);
    try {
      await resetMaintenanceCounter(id);
      toast.success("Техническое обслуживание зафиксировано");
      mutate();
      setIsMaintenanceModalOpen(false);
    } catch (err) {
      toast.error("Не удалось сбросить счетчик");
      console.error(err);
    } finally {
      setIsResetting(false);
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <div className={styles.loading}>
          <Spinner size={22} />
          <span>Загрузка инструмента…</span>
        </div>
      </PageContainer>
    );
  }

  if (error || !item) {
    return <ErrorBlock message="Инструмент не найден в базе данных" />;
  }

  const purchasePrice = item?.purchase_price || 0;
  const totalEarned = (item?.total_work_days || 0) * (item.daily_price || 0);
  const roiPercentage =
    purchasePrice > 0 ? Math.round((totalEarned / purchasePrice) * 100) : 0;

  const daysDisplay = calculateDaysInWork(item?.created_at);

  const utilizationRate = Math.min(
    Math.round(((item.total_work_days || 0) / (daysDisplay || 1)) * 100),
    100,
  );

  return (
    <PageContainer>
      <div className={`${styles.pageContainer} ${styles.fadeIn}`}>
        <Breadcrumbs items={breadcrumbItems} />

        <div className={styles.headerSection}>
          <div className={styles.titleBlock}>
            <div className={styles.titleRow}>
              <h1>{item.name}</h1>
              <span className={`${styles.statusBadge} ${styles[item.status]}`}>
                {item.status ? validateStatus(item.status) : "Неизвестно"}
              </span>
            </div>
            <div className={styles.metaInfo}>
              <span className={styles.info}>Арт. {item.article || "—"}</span>
              <span className={styles.divider}>|</span>
              <span className={styles.info}>
                S/N. {item.serial_number || "—"}
              </span>
            </div>
          </div>

          <div className={styles.actionsBar}>
            <button
              onClick={() => setIsMaintenanceModalOpen(true)}
              className={`${styles.btn} ${styles.btnSecondary}`}
            >
              <WrenchIcon width={18} /> Обслуживание
            </button>
            <Link
              href={`/inventory/${id}/edit`}
              className={`${styles.btn} ${styles.btnPrimary}`}
            >
              <Pencil width={18} /> Редактировать
            </Link>
          </div>
        </div>

        {/* ===== ДВУХКОЛОНОЧНЫЙ ЛЕЙАУТ ===== */}
        <div className={styles.dashboardGrid}>
          {/* ЛЕВАЯ КОЛОНКА: Визуал */}
          <div className={styles.leftColumn}>
            <div className={styles.heroImageContainer}>
              {item?.image_url ? (
                <>
                  {isTall && (
                    <Image
                      src={item.image_url}
                      alt=""
                      aria-hidden
                      fill
                      sizes="100px"
                      className={styles.heroBackdrop}
                    />
                  )}
                  <Image
                    src={item.image_url}
                    alt={item.name || "Tool Image"}
                    fill
                    priority
                    sizes="(max-width: 600px) 100vw, (max-width: 1200px) 560px, 40vw"
                    className={`${styles.heroImage} ${isTall ? styles.heroContain : ""} ${
                      isImageLoading ? styles.imageLoading : styles.imageLoaded
                    }`}
                    onLoad={(e) => {
                      const { naturalWidth, naturalHeight } = e.currentTarget;
                      setIsTall(naturalWidth / naturalHeight < 1.2);
                      setIsImageLoading(false);
                    }}
                  />
                </>
              ) : (
                <div className={styles.imagePlaceholder}>
                  <ImageIcon size={64} strokeWidth={1} />
                  <span>Нет фото</span>
                </div>
              )}
            </div>
            <div className={styles.calendarWrapper}>
              <Calendar inventoryId={id} />
            </div>
          </div>

          {/* ПРАВАЯ КОЛОНКА: Информация */}
          <div className={styles.rightColumn}>
            {/* Метрики в строку */}
            <div className={styles.metricsRow}>
              <div className={styles.metricCardSmall}>
                <div className={styles.metricHeader}>
                  <span className={styles.metricTitle}>Окупаемость</span>
                  <div className={`${styles.iconBox} ${styles.iconGreen}`}>
                    <TrendingUp size={18} />
                  </div>
                </div>
                <div className={styles.metricContent}>
                  <span className={styles.bigNumber}>{roiPercentage}%</span>
                  <span className={styles.subTextGreen}>
                    +{totalEarned.toLocaleString()} ₽
                  </span>
                </div>
              </div>

              <div className={styles.metricCardSmall}>
                <div className={styles.metricHeader}>
                  <span className={styles.metricTitle}>Загрузка</span>
                  <div className={`${styles.iconBox} ${styles.iconBlue}`}>
                    <Settings size={18} />
                  </div>
                </div>
                <div className={styles.metricContent}>
                  <span className={styles.bigNumber}>{utilizationRate}%</span>
                  <div className={styles.miniProgress}>
                    <div style={{ width: `${utilizationRate}%` }}></div>
                  </div>
                  <p className={styles.subValueBlue}>
                    {item.total_work_days || 0} из {daysDisplay} дн. в работе
                  </p>
                </div>
              </div>

              <div className={styles.metricCardSmall}>
                <div className={styles.metricHeader}>
                  <span className={styles.metricTitle}>До следующего ТО</span>
                  <div className={`${styles.iconBox} ${styles.iconOrange}`}>
                    <WrenchIcon size={18} />
                  </div>
                </div>
                <div className={styles.metricContentPadding}>
                  <MaintenanceProgress
                    current={item.work_days_count || 0}
                    interval={item.maintenance_interval_days || 30}
                  />
                </div>
              </div>
            </div>

            {/* Технические данные */}
            <div className={styles.detailsCard}>
              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <h3 className={styles.cardTitle}>
                    <ClipboardList size={20} className={styles.iconBlue} />
                    Технические данные
                  </h3>
                </div>
                <div className={styles.cardContent}>
                  <ItemDetailsList item={item} />
                </div>
              </div>
            </div>

            {/* История аренды */}
            <div className={styles.historySection}>
              <ItemRentalHistory itemId={id} />
            </div>
          </div>
        </div>

        <MaintenanceConfirmModal
          isOpen={isMaintenanceModalOpen}
          onClose={() => setIsMaintenanceModalOpen(false)}
          onConfirm={handleResetTO}
          loading={isResetting}
        />
      </div>
    </PageContainer>
  );
}
