import { useState, useEffect, useCallback } from "react";

const API_URL = "http://localhost:3001/api";

export interface Order {
    id: string;
    product: string;
    productImage: string;
    email: string;
    amount: number;
    status: "pending" | "paid" | "cancelled";
    planDuration: string;
    date: string;
}

export interface CreateOrderData {
    productId: string;
    planIndex: number;
    email: string;
    name: string;
    telegram: string;
    phone: string;
    notes: string;
    paymentMethod: "bank" | "crypto" | "khqr";
}

export function useOrders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchOrders = useCallback(async () => {
        const token = localStorage.getItem("token");
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/orders`, {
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

    const createOrder = useCallback(async (data: CreateOrderData): Promise<Order> => {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/orders`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(data),
        });

        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.message || "Failed to create order");
        }

        return res.json();
    }, []);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    return { orders, loading, error, refetch: fetchOrders, createOrder };
}