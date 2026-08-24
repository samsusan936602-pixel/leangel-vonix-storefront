import { CheckoutCompleteClient } from "@/components/CheckoutCompleteClient";

export default async function CheckoutCompletePage({
  searchParams
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const params = await searchParams;
  return <CheckoutCompleteClient sessionId={params.session_id} />;
}
