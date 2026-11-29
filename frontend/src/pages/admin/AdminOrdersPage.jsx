import { useEffect, useState } from 'react';
import { adminApi } from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';

const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    adminApi
      .getOrders()
      .then((data) => setOrders(data || []))
      .catch(() => showToast('Failed to load orders', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (orderId, status) => {
    try {
      await adminApi.updateOrderStatus(orderId, status);
      showToast('Order status updated');
      load();
    } catch {
      showToast('Failed to update order status', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-950">Customer Orders</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Review guest orders and update fulfillment statuses.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-neutral-500">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center text-sm text-neutral-500">
          No customer orders placed yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-neutral-200 rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-neutral-950">{order.orderNumber}</span>
                    <span className="text-xs text-neutral-500">
                      {new Date(order.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-600 mt-1">
                    {order.customerName} · {order.customerEmail} · {order.customerPhone}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {order.shippingAddress}, {order.city} {order.state} - {order.postalCode}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-base font-bold text-neutral-950">
                    ₹{order.totalAmount.toLocaleString('en-IN')}
                  </span>
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    className="px-3 py-1.5 text-xs font-semibold border border-neutral-300 rounded-md bg-white"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="divide-y divide-neutral-100 text-sm">
                {order.items?.map((item) => (
                  <div key={item.id} className="py-2 flex justify-between">
                    <div>
                      <span className="font-medium text-neutral-900">{item.productName}</span>
                      <span className="text-xs text-neutral-500 ml-2">
                        × {item.quantity}
                        {item.size ? ` · ${item.size}` : ''}
                        {item.colour ? ` · ${item.colour}` : ''}
                      </span>
                    </div>
                    <span className="font-medium text-neutral-800">
                      ₹{item.lineTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

