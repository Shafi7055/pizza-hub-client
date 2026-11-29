"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardPage from "../../../../components/DashboardPage";
import DashboardTable from "../../../../components/DashboardTable";
import { api } from "../../../../lib/api";

function formatDeliveryDate(value) {
  if (typeof value !== "string" || !/\b\d{4}\b/.test(value)) return value || "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function formatAmount(value) {
  return Number.isFinite(Number(value))
    ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value))
    : "—";
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api("/api/orders")
      .then(({ orders: allOrders }) => {
        if (active) setOrders(allOrders);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const recentOrders = useMemo(
    () => [...orders].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
    [orders]
  );
  const pendingOrders = orders.filter((order) => order.status === "pending").length;
  const unpaidOrders = orders.filter((order) => order.paymentStatus === "unpaid").length;

  return (
    <DashboardPage
      eyebrow="ORDER MANAGEMENT"
      title="Customer orders"
      description="Review order requests across PizzaHub, including orders placed without payment."
      stats={[
        { label: "Total orders", value: loading || error ? "—" : orders.length, note: "All customer orders" },
        { label: "Pending review", value: loading || error ? "—" : pendingOrders, note: "Awaiting a decision" },
        { label: "Unpaid", value: loading || error ? "—" : unpaidOrders, note: "Placed without card payment" },
      ]}
    >
      {error && <p className="demo-note" role="alert">{error}</p>}
      {loading ? (
        <p className="demo-note" role="status">Loading customer orders…</p>
      ) : error ? null : recentOrders.length ? (
        <DashboardTable
          title="All customer orders"
          description="Pending orders are available for restaurant review."
          columns={["Customer", "Item", "Restaurant", "Delivery", "Total", "Payment", "Status"]}
          rows={recentOrders.map((order) => [
            order.customerName || "Customer",
            `${order.itemName || "Menu item"}${order.quantity > 1 ? ` × ${order.quantity}` : ""}`,
            order.restaurant || "—",
            formatDeliveryDate(order.deliveryDate),
            formatAmount(order.totalAmount),
            order.paymentStatus === "paid" ? "Paid" : order.paymentStatus === "unpaid" ? "Unpaid" : "—",
            <span className={`status-pill ${order.status}`} key={order.id}>{order.status}</span>,
          ])}
        />
      ) : (
        <div className="empty-state">
          <span>↗</span>
          <h2>No customer orders yet.</h2>
          <p>New orders will appear here for the admin team to review.</p>
        </div>
      )}
    </DashboardPage>
  );
}
