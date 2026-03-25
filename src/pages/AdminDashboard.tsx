import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { DollarSign, Package, ShoppingCart, Settings, Users } from "lucide-react";
import Layout from "@/components/Layout";
import { useAdmin } from "@/hooks/useAdmin";

const AdminDashboard = () => {
  const { stats, orders, loading } = useAdmin();

  const recentOrders = orders.slice(0, 5);

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">ផ្ទាំងគ្រប់គ្រង</h1>
          <p className="text-muted-foreground mt-1">គ្រប់គ្រងអាជីវកម្ម តាមដានការបញ្ជាទិញ និងចំណូល។</p>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {loading || !stats ? (
            Array(4).fill(0).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="h-32 rounded-2xl animate-pulse bg-secondary"
              />
            ))
          ) : (
            [
              { icon: DollarSign, label: "ចំណូល​សរុប", value: `${stats.totalRevenue.toFixed(2)}`, color: "text-emerald-500" },
              { icon: ShoppingCart, label: "ការបញ្ជាទិញ", value: stats.totalOrders.toString(), color: "text-blue-500" },
              { icon: Package, label: "ផលិតផល", value: "4", color: "text-purple-500" },
              { icon: Settings, label: "ការទូទាត់", value: stats.pendingOrders.toString(), color: "text-orange-500" },
            ].map((stat, i) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="rounded-2xl border border-border bg-card p-6 shadow-card"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                      <p className="mt-2 text-2xl font-bold">{stat.value}</p>
                    </div>
                    <Icon className={`h-8 w-8 ${stat.color}`} />
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Admin Actions */}
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <Link
            to="/admin/products"
            className="rounded-2xl border border-border bg-card p-6 shadow-card transition-all hover:shadow-elevated hover:-translate-y-1"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-500/10">
                <Package className="h-6 w-6 text-purple-500" />
              </div>
              <div>
                <h3 className="font-semibold">គ្រប់គ្រងផលិតផល</h3>
                <p className="text-sm text-muted-foreground">បន្ថែម កែប្រែ ឬលុបផលិតផល</p>
              </div>
            </div>
          </Link>

          <Link
            to="/admin/orders"
            className="rounded-2xl border border-border bg-card p-6 shadow-card transition-all hover:shadow-elevated hover:-translate-y-1"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/10">
                <ShoppingCart className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <h3 className="font-semibold">គ្រប់គ្រងការបញ្ជាទិញ</h3>
                <p className="text-sm text-muted-foreground">បញ្ជាក់ការទូទាត់ និងគ្រប់គ្រងការបញ្ជាទិញ</p>
              </div>
            </div>
          </Link>

          <Link
            to="/admin/users"
            className="rounded-2xl border border-border bg-card p-6 shadow-card transition-all hover:shadow-elevated hover:-translate-y-1"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10">
                <Users className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <h3 className="font-semibold">គ្រប់គ្រងអ្នកប្រើ</h3>
                <p className="text-sm text-muted-foreground">គ្រប់គ្រងអ្នកប្រើ និងតួនាទី</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Recent Orders */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">ការបញ្ជាទិញចុងក្រោយ</h2>
            <Link to="/admin/orders" className="text-sm font-medium text-primary hover:underline">មើលទាំងអស់ →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">លេខកូដ</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">អតិថិជន</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">ផលិតផល</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">កញ្ចប់</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">តម្លៃ</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">ការទូទាត់</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">ស្ថានភាព</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">ថ្ងៃ</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i} className="border-b border-border/50">
                      <td className="py-3 px-2"><div className="h-4 w-20 bg-secondary animate-pulse rounded" /></td>
                      <td className="py-3 px-2"><div className="h-4 w-32 bg-secondary animate-pulse rounded" /></td>
                      <td className="py-3 px-2"><div className="h-4 w-24 bg-secondary animate-pulse rounded" /></td>
                      <td className="py-3 px-2"><div className="h-4 w-16 bg-secondary animate-pulse rounded" /></td>
                      <td className="py-3 px-2"><div className="h-4 w-16 bg-secondary animate-pulse rounded" /></td>
                      <td className="py-3 px-2"><div className="h-4 w-16 bg-secondary animate-pulse rounded" /></td>
                      <td className="py-3 px-2"><div className="h-4 w-16 bg-secondary animate-pulse rounded" /></td>
                      <td className="py-3 px-2"><div className="h-4 w-20 bg-secondary animate-pulse rounded" /></td>
                    </tr>
                  ))
                ) : recentOrders.length > 0 ? (
                  recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-border/50 hover:bg-secondary/50">
                      <td className="py-3 px-2 font-mono text-xs text-muted-foreground">{order.id.slice(0, 8)}</td>
                      <td className="py-3 px-2">
                        <div className="flex flex-col">
                          <span className="font-medium">{order.email}</span>
                          <span className="text-xs text-muted-foreground">{order.telegram}</span>
                        </div>
                      </td>
                      <td className="py-3 px-2">{order.product}</td>
                      <td className="py-3 px-2 text-muted-foreground text-xs">{order.planDuration}</td>
                      <td className="py-3 px-2 font-semibold">${order.amount}</td>
                      <td className="py-3 px-2">
                        <span className="inline-block rounded-full px-2 py-0.5 text-xs font-medium bg-blue-500/10 text-blue-700">
                          {order.paymentMethod === "khqr" ? "KHQR" : order.paymentMethod}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${order.status === "paid"
                            ? "bg-emerald-500/10 text-emerald-700"
                            : order.status === "cancelled"
                              ? "bg-red-500/10 text-red-700"
                              : "bg-yellow-500/10 text-yellow-700"
                            }`}
                        >
                          {order.status === "paid" ? "✓ បានទូទាត់" : order.status === "cancelled" ? "✕ បានលុប" : "⏳ រង់ចាំ"}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-muted-foreground">{new Date(order.date).toLocaleDateString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="py-4 text-center text-muted-foreground">No orders found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
