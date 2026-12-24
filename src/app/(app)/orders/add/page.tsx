import AddOrderForm from "@/components/Form/AddOrderForm/AddOrderForm";

interface AddOrderProps {
  searchParams: Promise<{ clientId?: string }>;
}

export default async function AddOrder({ searchParams }: AddOrderProps) {
  const { clientId } = await searchParams;

  return <AddOrderForm initialClientId={clientId} />;
}
