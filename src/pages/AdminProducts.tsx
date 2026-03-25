import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Plus, Edit2, Trash2, X, Check } from "lucide-react";
import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { useAdminProducts, type Product } from "@/hooks/useAdminProducts";
import type { Plan } from "@/hooks/useAdminProducts";

const AdminProducts = () => {
  const { products, loading, error, refetch, createProduct, updateProduct, deleteProduct } = useAdminProducts();
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    image: "",
    category: "",
    plans: [
      { duration: "1 Month", months: 1, priceUSD: 4.99, priceKHR: 20000 },
      { duration: "3 Months", months: 3, priceUSD: 12.99, priceKHR: 52000 },
      { duration: "12 Months", months: 12, priceUSD: 39.99, priceKHR: 160000 }
    ] as Plan[]
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const handleAddProduct = () => {
    setEditingProduct(null);
    setFormData({
      name: "",
      description: "",
      image: "",
      category: "",
      plans: [
        { duration: "1 Month", months: 1, priceUSD: 4.99, priceKHR: 20000 },
        { duration: "3 Months", months: 3, priceUSD: 12.99, priceKHR: 52000 },
        { duration: "12 Months", months: 12, priceUSD: 39.99, priceKHR: 160000 }
      ]
    });
    setShowForm(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      image: product.image,
      category: product.category || "",
      plans: product.plans?.length ? product.plans : [
        { duration: "1 Month", months: 1, priceUSD: 4.99, priceKHR: 20000 },
        { duration: "3 Months", months: 3, priceUSD: 12.99, priceKHR: 52000 },
        { duration: "12 Months", months: 12, priceUSD: 39.99, priceKHR: 160000 }
      ]
    });
    setShowForm(true);
  };

  const handlePlanChange = (index: number, field: keyof Plan, value: string | number) => {
    const updatedPlans = [...formData.plans];
    updatedPlans[index] = { ...updatedPlans[index], [field]: value };
    setFormData({ ...formData, plans: updatedPlans });
  };

  const handleAddPlan = () => {
    const newPlan: Plan = { duration: "New Plan", months: 1, priceUSD: 9.99, priceKHR: 40000 };
    setFormData({ ...formData, plans: [...formData.plans, newPlan] });
  };

  const handleRemovePlan = (index: number) => {
    if (formData.plans.length > 1) {
      const updatedPlans = formData.plans.filter((_, i) => i !== index);
      setFormData({ ...formData, plans: updatedPlans });
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, {
          name: formData.name,
          description: formData.description,
          image: formData.image,
          category: formData.category,
          features: []
        });
      } else {
        await createProduct({
          name: formData.name,
          description: formData.description,
          image: formData.image,
          category: formData.category,
          features: [],
          plans: formData.plans
        });
      }
      await refetch();
      setShowForm(false);
      setFormData({ name: "", description: "", image: "", category: "", plans: [] });
      setEditingProduct(null);
    } catch (err) {
      console.error("Failed to save product:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (productId: string) => {
    if (confirm("តើអ្នកពិតជាចង់លុបផលិតផលនេះទេ?")) {
      try {
        await deleteProduct(productId);
        await refetch();
      } catch (err) {
        console.error("Failed to delete product:", err);
      }
    }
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
            <h1 className="text-3xl font-bold">គ្រប់គ្រងផលិតផល</h1>
          </div>
          <button
            onClick={handleAddProduct}
            className="flex items-center gap-2 rounded-lg gradient-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> បន្ថែមផលិតផល
          </button>
        </div>

        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 rounded-2xl border border-border bg-card p-6 shadow-card"
          >
            <h2 className="mb-4 text-xl font-bold">{editingProduct ? "កែប្រែផលិតផល" : "បន្ថែមផលិតផលថ្មី"}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">ឈ្មោះផលិតផល</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="ឧ.ប. Telegram Premium"
                  className="w-full rounded-lg border border-border bg-secondary px-4 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">បរិយាយ</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="បរិយាយផលិតផល..."
                  className="w-full rounded-lg border border-border bg-secondary px-4 py-2 text-sm outline-none"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">តំណភ្ជាប់រូបភាព</label>
                <input
                  type="text"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-border bg-secondary px-4 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">ប្រភេទ</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full rounded-lg border border-border bg-secondary px-4 py-2 text-sm outline-none"
                >
                  <option value="">-- ជ្រើសរើសប្រភេទ --</option>
                  <option value="Streaming">Streaming</option>
                  <option value="Social Media">Social Media</option>
                  <option value="Design">Design</option>
                  <option value="VPN/Security">VPN/Security</option>
                </select>
              </div>

              {/* Pricing Plans Section */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium">កញ្ចប់តម្លៃ</label>
                  <button
                    type="button"
                    onClick={handleAddPlan}
                    className="text-xs text-primary hover:underline"
                  >
                    + បន្ថែមកញ្ចប់
                  </button>
                </div>
                <div className="space-y-3">
                  {formData.plans.map((plan, index) => (
                    <div key={index} className="flex items-center gap-2 rounded-lg bg-secondary p-3">
                      <div className="flex-1 grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={plan.duration}
                          onChange={(e) => handlePlanChange(index, "duration", e.target.value)}
                          placeholder="រយៈពេល"
                          className="rounded border border-border bg-background px-2 py-1 text-sm"
                        />
                        <input
                          type="number"
                          step="0.01"
                          value={plan.priceUSD}
                          onChange={(e) => handlePlanChange(index, "priceUSD", parseFloat(e.target.value))}
                          placeholder="តម្លៃ USD"
                          className="rounded border border-border bg-background px-2 py-1 text-sm"
                        />
                        <input
                          type="number"
                          value={plan.priceKHR}
                          onChange={(e) => handlePlanChange(index, "priceKHR", parseInt(e.target.value))}
                          placeholder="តម្លៃ KHR"
                          className="rounded border border-border bg-background px-2 py-1 text-sm"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemovePlan(index)}
                        disabled={formData.plans.length <= 1}
                        className="text-red-500 hover:text-red-700 disabled:opacity-30"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  onClick={handleSave}
                  disabled={saving || !formData.name || !formData.description || !formData.category}
                  className="flex-1 rounded-lg gradient-primary py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
                >
                  {saving ? "កំពុងរក្សាទុក..." : "រក្សាទុក"}
                </button>
                <button
                  onClick={() => { setShowForm(false); setEditingProduct(null); }}
                  className="flex-1 rounded-lg border border-border bg-secondary py-2 text-sm font-medium"
                >
                  បោះបង់
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Products List */}
        {loading ? (
          <div className="space-y-4">
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl bg-secondary" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">មិនមានផលិតផលទេ។</p>
          </div>
        ) : (
          <div className="space-y-4">
            {products.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-xl border border-border bg-card p-4 shadow-card"
              >
                <div className="flex items-start gap-4">
                  <img src={product.image} alt={product.name} className="h-16 w-16 rounded-lg object-contain bg-secondary p-2" />
                  <div className="flex-1">
                    <h3 className="font-semibold">{product.name}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">{product.description}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {product.plans?.map((plan, idx) => (
                        <span key={idx} className="text-xs bg-secondary px-2 py-1 rounded">
                          {plan.duration}: ${plan.priceUSD}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditProduct(product)}
                      className="flex items-center gap-1 rounded-lg bg-blue-500/10 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-500/20"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="flex items-center gap-1 rounded-lg bg-red-500/10 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-500/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AdminProducts;
