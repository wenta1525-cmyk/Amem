import { Router, Request, Response } from "express";
import db from "../database.js";
import { authenticateToken, requireAdmin, AuthRequest } from "../middleware/auth.js";

const router = Router();

// Get all products with plans
router.get("/", (req: Request, res: Response) => {
    try {
        const products = db.getProducts();

        const productsWithPlans = products.map((product) => {
            const plans = db.getPlansByProductId(product.id);

            return {
                ...product,
                plans: plans.map((plan) => ({
                    duration: plan.duration,
                    months: plan.months,
                    priceUSD: plan.priceUSD,
                    priceKHR: plan.priceKHR
                }))
            };
        });

        res.json(productsWithPlans);
    } catch (error) {
        console.error("Get products error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Get single product
router.get("/:id", (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const product = db.getProductById(id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        const plans = db.getPlansByProductId(id);

        res.json({
            ...product,
            plans: plans.map((plan) => ({
                duration: plan.duration,
                months: plan.months,
                priceUSD: plan.priceUSD,
                priceKHR: plan.priceKHR
            }))
        });
    } catch (error) {
        console.error("Get product error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Create product (admin only)
router.post("/", authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
    try {
        const { name, description, image, category, features, plans } = req.body;

        if (!name || !description || !image) {
            return res.status(400).json({ message: "Name, description and image are required" });
        }

        const product = db.createProduct({ name, description, image, category: category || "", features: features || [] });

        // Insert plans if provided
        if (plans && Array.isArray(plans)) {
            for (const plan of plans) {
                db.createPlan({
                    productId: product.id,
                    duration: plan.duration,
                    months: plan.months,
                    priceUSD: plan.priceUSD,
                    priceKHR: plan.priceKHR
                });
            }
        }

        res.status(201).json({ message: "Product created successfully", productId: product.id });
    } catch (error) {
        console.error("Create product error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Update product (admin only)
router.put("/:id", authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { name, description, image, category, features } = req.body;

        const product = db.getProductById(id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        db.updateProduct(id, { name, description, image, category, features: features || [] });

        res.json({ message: "Product updated successfully" });
    } catch (error) {
        console.error("Update product error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Delete product (admin only)
router.delete("/:id", authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;

        const product = db.getProductById(id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        db.deleteProduct(id);

        res.json({ message: "Product deleted successfully" });
    } catch (error) {
        console.error("Delete product error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

export default router;