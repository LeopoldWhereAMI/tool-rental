export const DATE_LOCALE = "ru-RU";

export const DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
};

export const ITEMS_PER_PAGE = 10;

export const ORDER_STATUS_LABELS: Record<string, string> = {
  all: "Все",
  active: "Активные",
  completed: "Завершенные",
  cancelled: "Отмененные",
};
