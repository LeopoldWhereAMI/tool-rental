"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm, SubmitHandler } from "react-hook-form";
import { getClientById, updateClient } from "@/services/clientsService";
import { toast } from "sonner";
import { User, Save, Info, Building } from "lucide-react";
import PageContainer from "@/components/PageContainer/PageContainer";
import Breadcrumbs from "@/components/ui/Breadcrumbs/Breadcrumbs";
import { CompanyFields } from "@/components/Form/AddOrderForm/components/OrderClientSection/CompanyFields";
import { IndividualFields } from "@/components/Form/AddOrderForm/components/OrderClientSection/IndividualFields";
import { getPassport, upsertPassport } from "@/services/passportService";
import styles from "./page.module.css";
import { ClientFormInput, clientSchema } from "@/lib/validators/clientSchema";

import { zodResolver } from "@hookform/resolvers/zod";
import Spinner from "@/components/ui/Spinner/Spinner";

export default function EditClientPage() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isSearching] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    formState: { errors },
  } = useForm<ClientFormInput>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      client_type: "individual",
      first_name: "",
      last_name: "",
      phone: "",
      passport_series: "",
      passport_number: "",
      issued_by: "",
      issue_date: "",
      registration_address: "",
    },
  });

  // Наблюдаем за типом клиента, чтобы понимать, какие поля рендерить
  const clientType = watch("client_type");

  // Получаем имя и фамилию для хлебных крошек
  const watchFirstName = watch("first_name");
  const watchLastName = watch("last_name");
  const watchCompanyName = watch("company_name");

  const breadcrumbItems = useMemo(
    () => [
      { label: "Клиенты", href: "/clients" },
      {
        label:
          clientType === "individual"
            ? `${watchLastName || ""} ${watchFirstName || ""}`.trim() ||
              "Клиент"
            : watchCompanyName || "Компания",
        href: `/clients/${id}`,
      },
      { label: "Редактировать профиль" },
    ],
    [watchFirstName, watchLastName, watchCompanyName, clientType, id],
  );

  useEffect(() => {
    if (!id) return;

    let cancelled = false;

    async function loadClient() {
      try {
        const client = await getClientById(id as string);

        if (cancelled) return;

        let passport = null;

        if (client.client_type === "individual") {
          passport = await getPassport(client.id);

          if (cancelled) return;
        }

        reset({
          client_type: client.client_type || "individual",

          first_name: client.first_name || "",
          last_name: client.last_name || "",
          middle_name: client.middle_name || "",
          phone: client.phone || "",

          company_name: client.company_name || "",
          inn: client.inn || "",
          kpp: client.kpp || "",
          ogrn: client.ogrn || "",
          legal_address: client.legal_address || "",

          passport_series: passport?.passport_series || "",
          passport_number: passport?.passport_number || "",
          issue_date: passport?.issue_date || "",
          issued_by: passport?.issued_by || "",
          registration_address: passport?.registration_address || "",
        });
      } catch (error) {
        if (cancelled) return;

        console.error("Ошибка загрузки клиента:", error);
        toast.error("Не удалось загрузить клиента");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadClient();

    return () => {
      cancelled = true;
    };
  }, [id, reset]);

  const onSubmit: SubmitHandler<ClientFormInput> = async (data) => {
    setSaving(true);

    try {
      const clientData = {
        client_type: data.client_type,
        phone: data.phone,

        ...(data.client_type === "individual"
          ? {
              first_name: data.first_name,
              last_name: data.last_name,
              middle_name: data.middle_name,
            }
          : {
              company_name: data.company_name,
              inn: data.inn,
              kpp: data.kpp,
              ogrn: data.ogrn,
              legal_address: data.legal_address,
            }),
      };

      await updateClient(id as string, clientData);

      if (data.client_type === "individual") {
        await upsertPassport(id as string, {
          passport_series: data.passport_series,
          passport_number: data.passport_number,
          issued_by: data.issued_by,
          issue_date: data.issue_date,
          registration_address: data.registration_address,
        });
      }

      toast.success("Данные клиента обновлены");
      router.push(`/clients/${id}`);
    } catch (err) {
      console.error(err);
      toast.error("Не удалось обновить данные");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <div className={styles.loading}>
          <Spinner size={22} />
          <span>Загрузка клиента…</span>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className={`${styles.pageContainer} ${styles.fadeIn}`}>
        <header className={styles.pageHeader}>
          <Breadcrumbs items={breadcrumbItems} />
          <h1 className={styles.pageTitle}>Редактирование профиля</h1>
          <p className={styles.pageSubtitle}>
            Измените личные данные и контактную информацию клиента
          </p>
        </header>

        <div className={styles.mainContent}>
          <main className={styles.formColumn}>
            <form id="edit-client-form" onSubmit={handleSubmit(onSubmit)}>
              <section className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>
                    {clientType === "individual" ? (
                      <User size={18} />
                    ) : (
                      <Building size={18} />
                    )}
                    Данные клиента
                  </h2>
                </div>

                {/* Общее поле для обоих типов */}
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>Номер телефона</label>
                  <input
                    className={`${styles.input} ${errors.phone ? styles.hasError : ""}`}
                    type="tel"
                    {...register("phone")}
                  />
                  {errors.phone && (
                    <span className={styles.errorText}>
                      {errors.phone.message}
                    </span>
                  )}
                </div>

                {/* Условный рендеринг ваших компонентов */}
                {clientType === "individual" ? (
                  <IndividualFields
                    register={register}
                    errors={errors}
                    control={control}
                    setValue={setValue}
                  />
                ) : (
                  <CompanyFields
                    register={register}
                    errors={errors}
                    isSearching={isSearching}
                  />
                )}
              </section>
            </form>
          </main>

          <aside className={styles.sidebar}>
            <div className={styles.sidebarCard}>
              <h3 className={styles.sidebarTitle}>Действия</h3>
              <button
                type="submit"
                form="edit-client-form"
                className={styles.submitBtn}
                disabled={saving}
              >
                <Save size={18} />{" "}
                {saving ? "Сохранение..." : "Сохранить изменения"}
              </button>
              <button
                type="button"
                onClick={() => router.back()}
                className={styles.cancelBtn}
              >
                Отмена
              </button>
              <div className={styles.infoBox}>
                <Info size={16} />
                <div className={styles.infoBoxText}>
                  Все изменения будут сохранены.
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </PageContainer>
  );
}
