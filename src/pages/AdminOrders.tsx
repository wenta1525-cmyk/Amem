import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Clock, Mail, XCircle } from "lucide-react";
import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { useAdmin } from "@/hooks/useAdmin";

const AdminOrders = () => {
  const { orders, loading, error, fetchOrders, updateOrderStatus } = useAdmin();
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "paid" | "cancelled">("all");

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = filterStatus === "all" ? orders : orders.filter((o) => o.status === filterStatus);

  const handleConfirmPayment = async (orderId: string) => {
    try {
      await updateOrderStatus(orderId, "paid");
      await fetchOrders();
    } catch (err) {
      console.error("Failed to update order:", err);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      await updateOrderStatus(orderId, "cancelled");
      await fetchOrders();
    } catch (err) {
      console.error("Failed to cancel order:", err);
    }
  };

  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const totalRevenue = orders.filter((o) => o.status === "paid").reduce((sum, o) => sum + o.amount, 0);

  if (error) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <p className="text-red-500">{error}</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link to="/admin" className="mb-2 inline-flex items-center gap-1 text-sm text-primary hover:underline">
            <ArrowLeft className="h-4 w-4" /> ត្រឡប់ទៅផ្ទាំងគ្រប់គ្រង
          </Link>
          <h1 className="text-3xl font-bold">គ្រប់គ្រងការបញ្ជាទិញ</h1>
        </div>

        {/* Stats */}
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-border bg-card p-6 shadow-card"
          >
            <p className="text-sm text-muted-foreground">បានបញ្ជាក់</p>
            <p className="mt-2 text-2xl font-bold text-emerald-600">${totalRevenue.toFixed(2)}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-border bg-card p-6 shadow-card"
          >
            <p className="text-sm text-muted-foreground">រង់ចាំការបញ្ជាក់</p>
            <p className="mt-2 text-2xl font-bold text-orange-600">{pendingCount}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl border border-border bg-card p-6 shadow-card"
          >
            <p className="text-sm text-muted-foreground">ការបញ្ជាទិញសរុប</p>
            <p className="mt-2 text-2xl font-bold">{orders.length}</p>
          </motion.div>
        </div>

        {/* Filter */}
        <div className="mb-6 flex gap-2">
          {(["all", "pending", "paid", "cancelled"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${filterStatus === status
                ? "gradient-primary text-primary-foreground"
                : "border border-border bg-secondary hover:bg-secondary/80"
                }`}
            >
              {status === "all" ? "ទាំងអស់" : status === "pending" ? "រង់ចាំ" : status === "paid" ? "បានបញ្ជាក់" : "បានលុប"}
            </button>
          ))}
        </div>

        {/* Orders Table */}
        <div className="rounded-2xl border border-border bg-card shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="text-left py-4 px-4 font-medium text-muted-foreground">លេខកូដ</th>
                  <th className="text-left py-4 px-4 font-medium text-muted-foreground">ផលិតផល</th>
                  <th className="text-left py-4 px-4 font-medium text-muted-foreground">អតិថិជន</th>
                  <th className="text-left py-4 px-4 font-medium text-muted-foreground">តម្លៃ</th>
                  <th className="text-left py-4 px-4 font-medium text-muted-foreground">ស្ថានភាព</th>
                  <th className="text-left py-4 px-4 font-medium text-muted-foreground">ថ្ងៃ</th>
                  <th className="text-left py-4 px-4 font-medium text-muted-foreground">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i} className="border-b border-border/50">
                      <td className="py-4 px-4"><div className="h-4 w-24 bg-secondary animate-pulse rounded" /></td>
                      <td className="py-4 px-4"><div className="h-4 w-32 bg-secondary animate-pulse rounded" /></td>
                      <td className="py-4 px-4"><div className="h-4 w-40 bg-secondary animate-pulse rounded" /></td>
                      <td className="py-4 px-4"><div className="h-4 w-16 bg-secondary animate-pulse rounded" /></td>
                      <td className="py-4 px-4"><div className="h-4 w-20 bg-secondary animate-pulse rounded" /></td>
                      <td className="py-4 px-4"><div className="h-4 w-20 bg-secondary animate-pulse rounded" /></td>
                      <td className="py-4 px-4"><div className="h-4 w-16 bg-secondary animate-pulse rounded" /></td>
                    </tr>
                  ))
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-muted-foreground">
                      មិនមានការបញ្ជាទិញ{filterStatus !== "all" ? filterStatus : ""} ទេ
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order, i) => (
                    <motion.tr
                      key={order.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="border-b border-border/50 hover:bg-secondary/30"
                    >
                      <td className="py-4 px-4 font-mono text-xs">{order.id}</td>
                      <td className="py-4 px-4">
                        <div>
                          <p className="font-medium">{order.product}</p>
                          <p className="text-xs text-muted-foreground">{order.planDuration}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs break-all">{order.email}</span>
                          </div>
                          <span className="text-xs text-muted-foreground">{order.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 font-semibold">${order.amount.toFixed(2)}</td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${order.status === "paid"
                            ? "bg-emerald-500/10 text-emerald-700"
                            : order.status === "cancelled"
                              ? "bg-red-500/10 text-red-700"
                              : "bg-yellow-500/10 text-yellow-700"
                            }`}
                        >
                          {order.status === "paid" ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" /> បានបញ្ជាក់
                            </>
                          ) : order.status === "cancelled" ? (
                            <>
                              <XCircle className="h-3 w-3" /> បានលុប
                            </>
                          ) : (
                            <>
                              <Clock className="h-3 w-3" /> រង់ចាំ
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-muted-foreground">{new Date(order.date).toLocaleDateString()}</td>
                      <td className="py-4 px-4">
                        {order.status === "pending" ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleConfirmPayment(order.id)}
                              className="rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-600 hover:bg-emerald-500/20"
                            >
                              បញ្ជាក់
                            </button>
                            <button
                              onClick={() => handleCancelOrder(order.id)}
                              className="rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-500/20"
                            >
                              លុប
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {order.status === "paid" ? "បានបញ្ជាក់" : "បានលុប"}
                          </span>
                        )}
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminOrders;
