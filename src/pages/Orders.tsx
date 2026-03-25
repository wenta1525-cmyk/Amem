import Layout from "@/components/Layout";
import { useOrders } from "@/hooks/useOrders";
import { cn } from "@/lib/utils";

const Orders = () => {
  const { orders, loading, error } = useOrders();

  if (loading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <div className="h-64 animate-pulse rounded-2xl bg-secondary" />
        </div>
      </Layout>
    );
  }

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
        <h1 className="mb-8 text-2xl font-bold">ការបញ្ជាទិញរបស់ខ្ញុំ</h1>

        {orders.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">មិនទាន់មានការបញ្ជាទិញទេ។</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
                <img src={order.productImage} alt={order.product} className="h-16 w-16 rounded-lg object-contain bg-secondary p-2" />
                <div className="flex-1">
                  <h3 className="font-semibold">{order.product}</h3>
                  <p className="text-sm text-muted-foreground">{order.planDuration}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">${order.amount}</p>
                  <span className={cn("text-xs font-medium",
                    order.status === "paid" ? "text-green-500" :
                      order.status === "cancelled" ? "text-red-500" : "text-yellow-500"
                  )}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Orders;
