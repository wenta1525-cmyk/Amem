import { useState, useCallback } from "react";

const API_URL = "http://localhost:3001/api";

export interface Order {
    id: string;
    product: string;
    productImage: string;
    email: string;
    name: string;
    telegram: string;
    phone: string;
    notes: string;
    paymentMethod: string;
    amount: number;
    status: "pending" | "paid" | "cancelled";
    planDuration: string;
    date: string;
}

export interface DashboardStats {
    totalRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    paidOrders: number;
}

export function useAdmin() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchStats = useCallback(async () => {
        const token = localStorage.getItem("token");
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/admin/stats`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (!res.ok) throw new Error("Failed to fetch stats");
            const data = await res.json();
            setStats(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchOrders = useCallback(async () => {
        const token = localStorage.getItem("token");
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/admin/orders`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (!res.ok) throw new Error("Failed to fetch orders");
            const data = await res.json();
            setOrders(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const updateOrderStatus = useCallback(async (orderId: string, status: "pending" | "paid" | "cancelled") => {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/admin/orders/${orderId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ status }),
        });

        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.message || "Failed to update order");
        }

        return res.json();
    }, []);

    return {
        stats,
        orders,
        loading,
        error,
        fetchStats,
        fetchOrders,
        updateOrderStatus,
    };
}