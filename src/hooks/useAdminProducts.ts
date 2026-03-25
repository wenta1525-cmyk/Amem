import { useState, useCallback, useEffect } from "react";

const API_URL = "http://localhost:3001/api";

export interface Plan {
    duration: string;
    months: number;
    priceUSD: number;
    priceKHR: number;
}

export interface Product {
    id: string;
    name: string;
    description: string;
    image: string;
    category: string;
    features: string[];
    plans: Plan[];
    createdAt: string;
}

export function useAdminProducts() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProducts = useCallback(async () => {
        const token = localStorage.getItem("token");
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/products`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (!res.ok) throw new Error("Failed to fetch products");
            const data = await res.json();
            setProducts(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const createProduct = useCallback(async (productData: { name: string; description: string; image: string; category: string; features?: string[]; plans?: Plan[] }) => {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/products`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(productData),
        });

        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.message || "Failed to create product");
        }

        return res.json();
    }, []);

    const updateProduct = useCallback(async (id: string, productData: { name: string; description: string; image: string; category: string; features?: string[] }) => {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/products/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(productData),
        });

        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.message || "Failed to update product");
        }

        return res.json();
    }, []);

    const deleteProduct = useCallback(async (id: string) => {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/products/${id}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.message || "Failed to delete product");
        }

        return res.json();
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    return {
        products,
        loading,
        error,
        refetch: fetchProducts,
        createProduct,
        updateProduct,
        deleteProduct,
    };
}