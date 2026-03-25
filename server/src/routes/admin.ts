import { Router, Response } from "express";
import db from "../database.js";
import { authenticateToken, requireAdmin, AuthRequest } from "../middleware/auth.js";
import bcrypt from "bcryptjs";

const router = Router();

// Get admin dashboard stats
router.get("/stats", authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
    try {
        const stats = db.getStats();
        const orders = db.getOrders();

        // Calculate paid orders count
        const paidOrders = orders.filter(o => o.status === "paid").length;

        // Get recent orders (last 5)
        const recentOrders = orders.slice(-5).reverse().map((order) => {
            const product = db.getProductById(order.productId);
            return {
                id: order.id,
                product: product?.name || "Unknown",
                productImage: product?.image || "",
                email: order.email,
                amount: order.amount,
                status: order.status,
                date: order.createdAt
            };
        });

        res.json({
            ...stats,
            paidOrders,
            recentOrders
        });
    } catch (error) {
        console.error("Get stats error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Get all orders (admin)
router.get("/orders", authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
    try {
        const orders = db.getOrders();

        const ordersWithProducts = orders.map((order) => {
            const product = db.getProductById(order.productId);
            return {
                ...order,
                product: product?.name || "Unknown",
                productImage: product?.image || "",
                name: "",
                telegram: "",
                phone: "",
                notes: "",
                paymentMethod: "khqr",
                date: new Date(order.createdAt).toISOString().split("T")[0]
            };
        });

        // Sort by date descending
        ordersWithProducts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        res.json(ordersWithProducts);
    } catch (error) {
        console.error("Get orders error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Update order status (admin)
router.patch("/orders/:id/status", authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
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

        db.updateOrder(id, { status: status as "pending" | "paid" | "cancelled" });

        res.json({ message: "Order status updated successfully" });
    } catch (error) {
        console.error("Update order error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Get all users (admin)
router.get("/users", authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
    try {
        const users = db.getUsers();

        // Return users without passwords
        const usersWithoutPassword = users.map((user) => ({
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            createdAt: user.createdAt
        }));

        res.json(usersWithoutPassword);
    } catch (error) {
        console.error("Get users error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Create user (admin)
router.post("/users", authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
    try {
        const { email, password, name, role } = req.body;

        if (!email || !password || !name) {
            return res.status(400).json({ message: "Email, password and name are required" });
        }

        // Check if user already exists
        const existingUser = db.getUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = bcrypt.hashSync(password, 10);
        const newUser = db.createUser({
            email,
            password: hashedPassword,
            name,
            role: role || "user"
        });

        res.status(201).json({
            message: "User created successfully",
            user: {
                id: newUser.id,
                email: newUser.email,
                name: newUser.name,
                role: newUser.role,
                createdAt: newUser.createdAt
            }
        });
    } catch (error) {
        console.error("Create user error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Update user (admin)
router.patch("/users/:id", authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { email, name, role, password } = req.body;

        const user = db.getUserById(id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Don't allow updating own admin account role
        if (req.user?.id === id && user.role === "admin" && role !== "admin") {
            return res.status(400).json({ message: "Cannot change your own admin role" });
        }

        const updateData: any = {};
        if (email) updateData.email = email;
        if (name) updateData.name = name;
        if (role) updateData.role = role;
        if (password) updateData.password = bcrypt.hashSync(password, 10);

        // Use database helper to update - need to add this method first
        const users = db.getUsers();
        const userIndex = users.findIndex(u => u.id === id);
        if (userIndex !== -1) {
            users[userIndex] = { ...users[userIndex], ...updateData };
            // Save to database
            const fs = require("fs");
            const path = require("path");
            const DB_PATH = path.join(process.cwd(), "db.json");
            const dbData = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
            dbData.users = users;
            fs.writeFileSync(DB_PATH, JSON.stringify(dbData, null, 2));
        }

        res.json({ message: "User updated successfully" });
    } catch (error) {
        console.error("Update user error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// Delete user (admin)
router.delete("/users/:id", authenticateToken, requireAdmin, (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;

        // Don't allow deleting own account
        if (req.user?.id === id) {
            return res.status(400).json({ message: "Cannot delete your own account" });
        }

        const user = db.getUserById(id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Don't allow deleting admin users
        if (user.role === "admin") {
            return res.status(400).json({ message: "Cannot delete admin users" });
        }

        // Delete user - need to add this to database
        const fs = require("fs");
        const path = require("path");
        const DB_PATH = path.join(process.cwd(), "db.json");
        const dbData = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
        dbData.users = dbData.users.filter((u: any) => u.id !== id);
        fs.writeFileSync(DB_PATH, JSON.stringify(dbData, null, 2));

        res.json({ message: "User deleted successfully" });
    } catch (error) {
        console.error("Delete user error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

export default router;