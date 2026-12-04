"use client";

import { useState, useEffect } from "react";
import Editor from "@monaco-editor/react";
import styles from "./ContractSample.module.css";
import { toast } from "sonner";

type Message = { type: "success" | "error"; text: string } | null;

export default function ContractEditorPage() {
  const [htmlContent, setHtmlContent] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  useEffect(() => {
    let ignore = false;

    fetch("/api/contract-template")
      .then((res) => res.json())
      .then((data) => {
        if (!ignore && data.success) {
          setHtmlContent(data.data);
        }
      })
      .catch((err) => {
        if (!ignore) console.error(err);
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const handleSave = () => {
    toast("Сохранить текущий шаблон договора?", {
      action: {
        label: "Сохранить",
        onClick: async () => {
          setIsSaving(true);
          setMessage(null);

          try {
            const res = await fetch("/api/contract-template", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ html_content: htmlContent }),
            });
            const data = await res.json();

            if (data.success) {
              toast.success("Шаблон успешно сохранён");
            } else {
              toast.error(`Ошибка: ${data.error}`);
            }
          } catch (err) {
            console.error(err);
            toast.error("Ошибка сети");
          } finally {
            setIsSaving(false);
          }
        },
      },
      cancel: {
        label: "Отмена",
        onClick: () => {},
      },
    });
  };

  const handleRestore = () => {
    toast("Откатить шаблон к предыдущей версии?", {
      action: {
        label: "Откатить",
        onClick: async () => {
          setIsSaving(true);
          setMessage(null);

          try {
            const res = await fetch("/api/contract-template", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action: "restore" }),
            });
            const data = await res.json();

            if (data.success) {
              setMessage({
                type: "success",
                text: "Шаблон восстановлен! Обновляю страницу...",
              });
              window.location.reload();
            } else {
              setMessage({ type: "error", text: `Ошибка: ${data.error}` });
            }
          } catch (err) {
            console.error(err);
            setMessage({ type: "error", text: "Ошибка сети" });
          } finally {
            setIsSaving(false);
          }
        },
      },
      cancel: {
        label: "Отмена",
        onClick: () => {},
      },
    });
  };

  if (isLoading) return <div className="p-8">Загрузка редактора...</div>;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.title}>
          <h1>Редактор шаблона договора</h1>
          <p>Настройте внешний вид вашего документа</p>
        </div>

        <div className={styles.actions}>
          {message && (
            <span
              className={`${styles.message} ${
                message.type === "success"
                  ? styles.messageSuccess
                  : styles.messageError
              }`}
            >
              {message.text}
            </span>
          )}

          <button
            onClick={handleRestore}
            className={`${styles.btn} ${styles.btnRestore}`}
            disabled={isSaving}
          >
            Откатить версию
          </button>

          <button
            onClick={handleSave}
            className={`${styles.btn} ${styles.btnSave}`}
            disabled={isSaving}
          >
            {isSaving ? "Сохранение..." : "Сохранить шаблон"}
          </button>
        </div>
      </header>

      <div className={styles.editorWrapper}>
        <Editor
          height="100%"
          defaultLanguage="html"
          value={htmlContent}
          onChange={(value) => setHtmlContent(value || "")}
          options={{
            wordWrap: "on",
            minimap: { enabled: false },
            fontSize: 14,
            padding: { top: 16 },
          }}
        />
      </div>

      <footer className={styles.footer}>
        {/* === БЛОК 1: КЛИЕНТ === */}
        <div className={styles.footerSection}>
          <h3>👤 Данные клиента</h3>
          <div className={styles.variableList}>
            {[
              "client_type",
              "last_name",
              "first_name",
              "middle_name",
              "clientShortName",
              "passport_series",
              "passport_number",
              "issued_by",
              "issue_date",
              "registration_address",
              "phone",
              "company_name",
              "inn",
              "kpp",
              "ogrn",
              "legal_address",
            ].map((v) => (
              <span key={v} className={styles.variableTag}>{`{{${v}}}`}</span>
            ))}
          </div>
        </div>

        {/* === БЛОК 2: ФИНАНСЫ И ДАТЫ === */}
        <div className={styles.footerSection}>
          <h3>💰 Финансы и даты</h3>
          <div className={styles.variableList}>
            {[
              "order_number",
              "total_price",
              "finalTotal",
              "basePrice",
              "security_deposit",
              "securityDepositWords",
              "totalPurchasePrice",
              "totalPurchasePriceWords",
              "adjValue",
              "hasAdjustment",
              "isExtraCharge",
              "formattedDate",
              "maxEndDateFormatted",
              "hours",
              "minutes",
            ].map((v) => (
              <span key={v} className={styles.variableTag}>{`{{${v}}}`}</span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
