import Layout from "@/components/Layout";
import HeroSection from "@/components/HeroSection";
import ProductCard from "@/components/ProductCard";
import { useProducts } from "@/hooks/useProducts";
import { useState } from "react";

const CATEGORIES = ["ទាំងអស់", "Streaming", "Social Media", "Design", "VPN/Security"];

const Index = () => {
  const { products, loading, error } = useProducts();
  const [selectedCategory, setSelectedCategory] = useState("ទាំងអស់");

  const filteredProducts = selectedCategory === "ទាំងអស់"
    ? products
    : products.filter((p) => p.category === selectedCategory);

  if (loading) {
    return (
      <Layout>
        <HeroSection />
        <section className="container mx-auto px-4 py-12">
          <h2 className="mb-6 text-xl font-bold md:text-2xl">🛍 ផលិតផលរបស់យើង</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-48 animate-pulse rounded-xl bg-secondary" />
            ))}
          </div>
        </section>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <HeroSection />
        <section className="container mx-auto px-4 py-12">
          <p className="text-red-500">បរាជ័យក្នុងការផ្ទុកផលិតផល: {error}</p>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <HeroSection />
      <section className="container mx-auto px-4 py-12">
        <h2 className="mb-6 text-xl font-bold md:text-2xl">ផលិតផលរបស់យើង</h2>

        {/* Category Filter */}
        <div className="mb-6 flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${selectedCategory === category
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {filteredProducts.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </section>
    </Layout>
  );
};

export default Index;
