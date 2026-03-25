import { Router, Request, Response } from "express";
import db from "../database.js";
import { authenticateToken, requireAdmin, AuthRequest } from "../middleware/auth.js";

const router = Router();

// Get orders (user: own orders, admin: all orders)
router.get("/", authenticateToken, (req: AuthRequest, res: Response) => {
    try {
        let orders;

        if (req.user!.role === "admin") {
            // Admin gets all orders
            orders = db.getOrders();
        } else {
            // Regular user gets their own orders
            orders = db.getUserOrders(req.user!.id);
        }

        const ordersWithDetails = orders.map((order) => {
            const product = db.getProductById(order.productId);
            return {
                id: order.id,
                product: product?.name || "Unknown",
                productImage: product?.image || "",
                email: order.email,
                amount: order.amount,
                status: order.status,
                planDuration: order.planDuration,
                date: new Date(order.createdAt).toISOString().split("T")[0]
            };
        });

        res.json(ordersWithDetails);
    } catch (error) {
        console.error("Get orders error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Create order
router.post("/", (req: Request, res: Response) => {
    try {
        const { productId, planIndex, email } = req.body;

        if (!productId || planIndex === undefined || !email) {
            return res.status(400).json({ message: "Product ID, plan index and email are required" });
        }

        // Get product and plan
        const plans = db.getPlansByProductId(productId);
        const plan = plans[planIndex];

        if (!plan) {
            return res.status(404).json({ message: "Plan not found" });
        }

        const product = db.getProductById(productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        const billNumber = `INV${Date.now().toString().slice(-8)}`;

        const order = db.createOrder({
            userId: null,
            productId,
            planId: plan.id,
            email,
            amount: plan.priceUSD,
            status: "pending",
            planDuration: plan.duration
        });

        res.status(201).json({
            id: billNumber,
            product: product.name,
            email,
            amount: plan.priceUSD,
            status: "pending",
            planDuration: plan.duration,
            date: new Date().toISOString().split("T")[0]
        });
    } catch (error) {
        console.error("Create order error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Update order status (admin only)
router.put("/:id/status", authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status || !["pending", "paid", "cancelled"].includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }

        const order = db.getOrderById(id);

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        db.updateOrder(id, { status });

        res.json({ message: "Order status updated" });
    } catch (error) {
        console.error("Update order status error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

export default router;