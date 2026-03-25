import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { motion } from "framer-motion";
import { Check, ArrowLeft } from "lucide-react";
import Layout from "@/components/Layout";
import { useProduct } from "@/hooks/useProducts";
import { cn } from "@/lib/utils";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { product, loading, error } = useProduct(id || "");
  const [selectedPlan, setSelectedPlan] = useState(0);

  if (loading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> ត្រលប់
          </button>
          <div className="h-96 animate-pulse rounded-2xl bg-secondary" />
        </div>
      </Layout>
    );
  }

  if (error || !product) {
    return (
      <Layout>
        <div className="container mx-auto flex flex-col items-center gap-4 px-4 py-20">
          <p className="text-muted-foreground">ផលិតផលមិនត្រូវបានរកឃើញ។</p>
          <button onClick={() => navigate("/")} className="text-sm text-primary underline">ទៅទំព័រដើម</button>
        </div>
      </Layout>
    );
  }

  const plan = product.plans[selectedPlan];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> ត្រលប់
        </button>

        <div className="grid gap-8 md:grid-cols-2">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center justify-center rounded-2xl bg-secondary p-12">
            <img src={product.image} alt={product.name} width={200} height={200} className="h-48 w-48 object-contain" />
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col gap-5">
            <h1 className="text-2xl font-bold md:text-3xl">{product.name}</h1>
            <p className="text-sm text-muted-foreground">{product.description}</p>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">ជ្រើសរើសរយៈពេល</span>
              <div className="grid grid-cols-3 gap-3">
                {product.plans.map((p, i) => (
                  <button
                    key={p.duration}
                    onClick={() => setSelectedPlan(i)}
                    className={cn(
                      "rounded-xl border-2 p-3 text-center transition-all",
                      selectedPlan === i
                        ? "border-primary bg-primary/5 shadow-card"
                        : "border-border hover:border-primary/40"
                    )}
                  >
                    <span className="block text-xs text-muted-foreground">{p.duration}</span>
                    <span className="block text-lg font-bold text-primary">${p.priceUSD}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">លក្ខណៈពិសេស</span>
              <ul className="grid grid-cols-2 gap-2">
                {product.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-accent" /> {f}
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => navigate(`/checkout/${product.id}?plan=${selectedPlan}`)}
              className="mt-4 w-full rounded-xl gradient-primary py-4 text-base font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              បន្តទៅទូទាត់ — ${plan.priceUSD}
            </button>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default ProductDetail;
