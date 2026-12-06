"use client";

import ClientRow from "../ClientRow/ClientRow";
import { ClientWithOrders, ViewMode } from "@/types";

import EmptyBlock from "@/components/ui/EmptyBlock/EmptyBlock";
import styles from "./ClientsTable.module.css";
import ClientCard from "../ClientCard/ClientCard";

interface ClientsTableProps {
  clients: ClientWithOrders[];
  viewMode: ViewMode;
  openMenuId: string | null;
  anchor: { top: number; left: number } | null;
  onToggleMenu: (e: React.MouseEvent<HTMLElement>, id: string) => void;
  onCloseMenu: () => void;
  onDelete: (id: string) => void;
}

export default function ClientsTable({
  clients,
  viewMode,
  openMenuId,
  anchor,
  onToggleMenu,
  onCloseMenu,
  onDelete,
}: ClientsTableProps) {
  const commonProps = {
    anchor,
    onClose: onCloseMenu,
    onDelete,
    onToggleMenu: (e: React.MouseEvent<HTMLElement>, id: string) =>
      onToggleMenu(e, id),
  };

  if (clients.length === 0) {
    return <EmptyBlock isSearch={true} message="Клиенты не найдены" />;
  }

  const renderContent = () => {
    if (viewMode === "table") {
      return (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Имя клиента</th>
                <th>Контактные данные</th>
                <th>Заказы</th>
                <th>Статус</th>
                <th>Лояльность</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <ClientRow
                  key={client.id}
                  client={client}
                  isMenuOpen={openMenuId === client.id}
                  {...commonProps}
                />
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // Режим карточек
    return (
      <div className={styles.cardsContainer}>
        {clients.map((client) => (
          <ClientCard
            key={client.id}
            client={client}
            isMenuOpen={openMenuId === client.id}
            {...commonProps}
          />
        ))}
      </div>
    );
  };

  return <div>{renderContent()}</div>;
}
