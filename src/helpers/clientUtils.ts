import { Client } from "@/types";

export function getClientDisplayName(client: Client | null): string {
  if (!client) return "Неизвестный клиент";

  if (client.client_type === "individual") {
    const parts = [
      client.last_name,
      client.first_name,
      client.middle_name,
    ].filter(Boolean);
    return parts.join(" ").trim();
  }

  return client.company_name || "Неизвестная компания";
}
