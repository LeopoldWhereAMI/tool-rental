export const formatExtensionDate = (date: string) => {
  return new Date(date).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export function splitDiscount(amounts: number[], discount: number) {
  const cents = amounts.map((a) => Math.round(a * 100));
  let rest = cents.reduce((s, c) => s + c, 0);
  let left = Math.min(Math.max(Math.round(discount * 100), 0), rest);

  return cents.map((c) => {
    const share = rest > 0 ? Math.round((left * c) / rest) : 0;
    left -= share;
    rest -= c;
    return share / 100;
  });
}
