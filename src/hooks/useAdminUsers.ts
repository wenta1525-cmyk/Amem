import { useState, useCallback, useEffect } from "react";

const API_URL = "http://localhost:3001/api";

export interface User {
    id: string;
    email: string;
    name: string;
    role: "user" | "admin";
    createdAt: string;
}

export function useAdminUsers() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchUsers = useCallback(async () => {
        const token = localStorage.getItem("token");
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/admin/users`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (!res.ok) throw new Error("Failed to fetch users");
            const data = await res.json();
            setUsers(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const createUser = useCallback(async (userData: { email: string; password: string; name: string; role?: string }) => {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/admin/users`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(userData),
        });

        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.message || "Failed to create user");
        }

        return res.json();
    }, []);

    const updateUser = useCallback(async (id: string, userData: { email?: string; name?: string; role?: string; password?: string }) => {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/admin/users/${id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(userData),
        });

        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.message || "Failed to update user");
        }

        return res.json();
    }, []);

    const deleteUser = useCallback(async (id: string) => {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/admin/users/${id}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.message || "Failed to delete user");
        }

        return res.json();
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    return {
        users,
        loading,
        error,
        refetch: fetchUsers,
        createUser,
        updateUser,
        deleteUser,
    };
}