import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Plus, User, Shield, Trash2, Edit2 } from "lucide-react";
import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { useAdminUsers } from "@/hooks/useAdminUsers";

const AdminUsers = () => {
    const { users, loading, error, refetch, createUser, updateUser, deleteUser } = useAdminUsers();
    const [showForm, setShowForm] = useState(false);
    const [editingUser, setEditingUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
    const [formData, setFormData] = useState({ email: "", password: "", name: "", role: "user" });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        refetch();
    }, [refetch]);

    const handleAddUser = async () => {
        if (!formData.email || !formData.password || !formData.name) return;
        setSaving(true);
        try {
            await createUser(formData);
            await refetch();
            setShowForm(false);
            setFormData({ email: "", password: "", name: "", role: "user" });
        } catch (err) {
            console.error("Failed to create user:", err);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteUser = async (userId: string) => {
        if (confirm("តើអ្នកពិតជាចង់លុបអ្នកប្រើនេះទេ?")) {
            try {
                await deleteUser(userId);
                await refetch();
            } catch (err) {
                console.error("Failed to delete user:", err);
            }
        }
    };

    const handleEditUser = (user: { id: string; name: string; email: string; role: string }) => {
        setEditingUser(user);
        setFormData({ email: user.email, password: "", name: user.name, role: user.role });
        setShowForm(true);
    };

    const handleSaveUser = async () => {
        if (!formData.name || !formData.email) return;
        setSaving(true);
        try {
            if (editingUser) {
                await updateUser(editingUser.id, {
                    email: formData.email,
                    name: formData.name,
                    role: formData.role,
                    password: formData.password || undefined
                });
            } else {
                await createUser(formData);
            }
            await refetch();
            setShowForm(false);
            setEditingUser(null);
            setFormData({ email: "", password: "", name: "", role: "user" });
        } catch (err) {
            console.error("Failed to save user:", err);
        } finally {
            setSaving(false);
        }
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingUser(null);
        setFormData({ email: "", password: "", name: "", role: "user" });
    };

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
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <Link to="/admin" className="mb-2 inline-flex items-center gap-1 text-sm text-primary hover:underline">
                            <ArrowLeft className="h-4 w-4" /> ត្រឡប់ទៅផ្ទាំងគ្រប់គ្រង
                        </Link>
                        <h1 className="text-3xl font-bold">គ្រប់គ្រងអ្នកប្រើ</h1>
                    </div>
                    <button
                        onClick={() => setShowForm(true)}
                        className="flex items-center gap-2 rounded-lg gradient-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
                    >
                        <Plus className="h-4 w-4" /> បន្ថែមអ្នកប្រើ
                    </button>
                </div>

                {showForm && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8 rounded-2xl border border-border bg-card p-6 shadow-card"
                    >
                        <h2 className="mb-4 text-xl font-bold">{editingUser ? "កែប្រែអ្នកប្រើ" : "បន្ថែមអ្នកប្រើថ្មី"}</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">ឈ្មោះ</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="ឈ្មោះពេញ"
                                    className="w-full rounded-lg border border-border bg-secondary px-4 py-2 text-sm outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">អ៊ីមែល</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    placeholder="អ៊ីមែល@ឧទាហរណ៍.com"
                                    className="w-full rounded-lg border border-border bg-secondary px-4 py-2 text-sm outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    {editingUser ? "ពាក្យសម្ងាត់ (ទុកមួយថ្មីប្រសិនបើចង់ផ្លាស់ប្តូរ)" : "ពាក្យសម្ងាត់"}
                                </label>
                                <input
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    placeholder={editingUser ? "ទុកមួយថ្មី" : "ពាក្យសម្ងាត់"}
                                    className="w-full rounded-lg border border-border bg-secondary px-4 py-2 text-sm outline-none"
                                    required={!editingUser}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">តួនាទី</label>
                                <select
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    className="w-full rounded-lg border border-border bg-secondary px-4 py-2 text-sm outline-none"
                                >
                                    <option value="user">អ្នកប្រើ</option>
                                    <option value="admin">អ្នកគ្រប់គ្រង</option>
                                </select>
                            </div>
                            <div className="flex gap-2 pt-4">
                                <button
                                    onClick={handleSaveUser}
                                    disabled={saving || !formData.email || !formData.name}
                                    className="flex-1 rounded-lg gradient-primary py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
                                >
                                    {saving ? "កំពុងរក្សាទុក..." : editingUser ? "រក្សាទុក" : "បង្កើត"}
                                </button>
                                <button
                                    onClick={handleCloseForm}
                                    className="flex-1 rounded-lg border border-border bg-secondary py-2 text-sm font-medium"
                                >
                                    បោះបង់
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Users List */}
                {loading ? (
                    <div className="space-y-4">
                        {Array(4).fill(0).map((_, i) => (
                            <div key={i} className="h-20 animate-pulse rounded-xl bg-secondary" />
                        ))}
                    </div>
                ) : users.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground">មិនមានអ្នកប្រើទេ។</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {users.map((user, i) => (
                            <motion.div
                                key={user.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 shadow-card"
                            >
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
                                    {user.role === "admin" ? (
                                        <Shield className="h-6 w-6 text-primary" />
                                    ) : (
                                        <User className="h-6 w-6 text-muted-foreground" />
                                    )}
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold">{user.name}</h3>
                                    <p className="text-xs text-muted-foreground">{user.email}</p>
                                    <p className="text-xs text-muted-foreground">បានចូល: {new Date(user.createdAt).toLocaleDateString()}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${user.role === "admin"
                                        ? "bg-primary/10 text-primary"
                                        : "bg-secondary text-muted-foreground"
                                        }`}>
                                        {user.role === "admin" ? "អ្នកគ្រប់គ្រង" : "អ្នកប្រើ"}
                                    </span>
                                    <button
                                        onClick={() => handleEditUser(user)}
                                        className="flex items-center gap-1 rounded-lg bg-blue-500/10 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-500/20"
                                    >
                                        <Edit2 className="h-4 w-4" />
                                    </button>
                                    {user.role !== "admin" && (
                                        <button
                                            onClick={() => handleDeleteUser(user.id)}
                                            className="flex items-center gap-1 rounded-lg bg-red-500/10 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-500/20"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default AdminUsers;