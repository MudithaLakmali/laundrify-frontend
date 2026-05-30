"use client";

import { useEffect, useMemo, useState } from "react";
import Navbar from "@/app/components/navbar";
import { useOrderApi, useProfileApi, useRequireAuth } from "@/lib/hooks";
import { Order, LaundryProfile } from "@/lib/types";
import OrderCard from "./components/OrderCard";
import LaundryCard from "./components/LaundryCard";
import OrderDetailsModal from "./components/OrderDetailsModal";

export default function CustomerDashboard() {
  const { user, isHydrated, isAuthorized } = useRequireAuth(["CUSTOMER"]);
  const { getCustomerOrders, createOrder, getOrder } = useOrderApi();
  const { getAllLaundries } = useProfileApi();

  const [orders, setOrders] = useState<Order[]>([]);
  const [laundries, setLaundries] = useState<LaundryProfile[]>([]);
  const [loading, setLoading] = useState(false);

  const [query, setQuery] = useState("");
  const filteredLaundries = useMemo(() => {
    if (!query) return laundries;
    return laundries.filter((l) =>
      l.laundryName.toLowerCase().includes(query.toLowerCase()) || l.address.toLowerCase().includes(query.toLowerCase())
    );
  }, [laundries, query]);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [placingFor, setPlacingFor] = useState<LaundryProfile | null>(null);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (user?.userId) {
          const o = await getCustomerOrders(user.userId);
          setOrders(o || []);
        }
        const l = await getAllLaundries();
        setLaundries(l || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.userId]);

  if (!isHydrated || !isAuthorized || !user) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-gray-50 pt-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#104a5f]" />
        </div>
      </>
    );
  }

  const handleOpenOrder = async (order: Order) => {
    // fetch latest order details
    try {
      const fresh = await getOrder(order.orderId);
      setSelectedOrder(fresh || order);
    } catch (e) {
      setSelectedOrder(order);
    }
  };

  const handlePlaceOrder = (laundry: LaundryProfile) => {
    setPlacingFor(laundry);
  };

  const handleSubmitPlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!placingFor || !user) return;
    setPlacing(true);

    try {
      // simple example: create a single-item order, in real app collect items
      const laundryId = placingFor.laundryId || placingFor.id;
      if (!laundryId) {
        throw new Error("Selected laundry has no id");
      }

      const req = {
        userId: user.userId,
        laundryId,
        pickupAddress: user.name || "Customer pickup location",
        pickupDate: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        paymentMethod: "CASH" as const,
        items: [{ service: "Washing", quantity: 1, notes: "Placed from dashboard" }],
      };
      const newOrder = await createOrder(req);
      // refresh orders
      if (user?.userId) {
        const o = await getCustomerOrders(user.userId);
        setOrders(o || []);
      }
      setPlacingFor(null);
      setSelectedOrder(newOrder);
    } catch (err) {
      console.error(err);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="flex min-h-screen bg-gray-50 pt-20 px-6">
        <aside className="w-72 pr-6">
          <div className="bg-white p-4 rounded-lg shadow mb-6">
            <h2 className="text-lg font-semibold">Welcome{user?.name ? `, ${user.name}` : ''}</h2>
            <p className="text-sm text-gray-500">Manage orders and discover laundries</p>
          </div>

          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="font-medium mb-2">Search Laundries</h3>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or address"
              className="w-full px-3 py-2 border rounded-md"
            />
          </div>
        </aside>

        <main className="flex-1">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="lg:col-span-2 space-y-6">
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold">Your Orders</h3>
                </div>

                {loading ? (
                  <div className="py-12 text-center text-gray-500">Loading...</div>
                ) : orders.length === 0 ? (
                  <div className="py-8 text-center text-gray-500">You have no orders yet. Place your first order!</div>
                ) : (
                  <div className="grid gap-3">
                    {orders.map((o) => (
                      <OrderCard key={o.orderId} order={o} onOpen={handleOpenOrder} />
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white p-4 rounded-lg shadow">
                <h3 className="text-xl font-semibold mb-3">Order Details</h3>
                <p className="text-sm text-gray-600">Click an order to view details and actions.</p>
              </div>
            </section>

            <aside>
              <div className="bg-white p-4 rounded-lg shadow space-y-4">
                <h3 className="text-lg font-semibold">Available Laundries</h3>
                <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                  {filteredLaundries.map((l) => (
                    <LaundryCard key={l.laundryId || l.id || l.laundryName} laundry={l} onOrder={handlePlaceOrder} />
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </main>
      </div>

      <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />

      {/* Place order drawer/modal */}
      {placingFor && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-lg font-semibold">Place Order at {placingFor.laundryName}</h4>
              <button onClick={() => setPlacingFor(null)} className="text-gray-600">Close</button>
            </div>
            <form onSubmit={handleSubmitPlaceOrder} className="space-y-4">
              <p className="text-sm text-gray-600">This example places a single 'Standard Wash' item. Customize items in full UI.</p>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setPlacingFor(null)} className="px-4 py-2 border rounded">Cancel</button>
                <button type="submit" disabled={placing} className="px-4 py-2 bg-[#104a5f] text-white rounded">{placing ? 'Placing...' : 'Place Order'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

