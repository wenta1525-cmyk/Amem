import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import type { Product } from "@/hooks/useProducts";

interface ProductCardProps {
  product: Product;
  index: number;
}

const ProductCard = ({ product, index }: ProductCardProps) => {
  const lowestPrice = product.plans[0].priceUSD;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
    >
      <Link
        to={`/product/${product.id}`}
        className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all hover:shadow-elevated hover:-translate-y-1"
      >
        <div className="flex items-center justify-center bg-secondary p-6">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            width={120}
            height={120}
            className="h-24 w-24 object-contain transition-transform group-hover:scale-110"
          />
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          <h3 className="text-base font-semibold">{product.name}</h3>
          <p className="line-clamp-2 text-xs text-muted-foreground">{product.description}</p>
          <div className="mt-auto flex items-end justify-between pt-3">
            <div>
              <span className="text-xs text-muted-foreground">From</span>
              <p className="text-lg font-bold text-primary">${lowestPrice}</p>
            </div>
            <span className="rounded-full gradient-primary px-3 py-1.5 text-[10px] font-medium text-primary-foreground transition-opacity group-hover:opacity-90 md:px-4 md:py-2 md:text-xs">
              Buy Now
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;
