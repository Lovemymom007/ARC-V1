import NavBar from "@/components/NavBar";
import OrderStatus from "@/components/OrderStatus";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <>
      <NavBar />
      <main style={{ maxWidth: 640, margin: "60px auto", padding: "0 24px 80px" }}>
        <OrderStatus orderId={id} />
      </main>
    </>
  );
}
