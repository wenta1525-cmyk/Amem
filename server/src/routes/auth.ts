import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import db from "../database.js";
import { authenticateToken, generateToken, AuthRequest } from "../middleware/auth.js";

const router = Router();

// Register
router.post("/register", async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "Name, email and password are required" });
        }

        // Check if user exists
        const existingUser = db.getUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({ message: "Email already registered" });
        }

        // Create user
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = db.createUser({
            email,
            password: hashedPassword,
            name,
            role: "user"
        });

        const token = generateToken({ id: user.id, email: user.email, name: user.name, role: user.role });

        res.status(201).json({
            message: "Registration successful",
            token,
            user: { id: user.id, email: user.email, name: user.name, role: user.role }
        });
    } catch (error) {
        console.error("Register error:", error);
        res.status(500).json({ message: "Server error during registration" });
    }
});

// Login
router.post("/login", async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        // Find user
        const user = db.getUserByEmail(email);

        if (!user) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        // Verify password
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const token = generateToken({ id: user.id, email: user.email, name: user.name, role: user.role });

        res.json({
            message: "Login successful",
            token,
            user: { id: user.id, email: user.email, name: user.name, role: user.role }
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: "Server error during login" });
    }
});

// Forgot password - request reset token
router.post("/forgot-password", async (req: Request, res: Response) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        // Check if user exists
        const user = db.getUserByEmail(email);
        if (!user) {
            // Don't reveal if user exists or not
            return res.json({ message: "If the email exists, a reset link will be sent" });
        }

        // Generate a simple reset token (in production, use crypto.randomBytes and email it)
        const resetToken = crypto.randomBytes(32).toString("hex");
        const resetTokenExpiry = new Date(Date.now() + 3600000).toISOString(); // 1 hour

        // Store reset token in database (add a simple in-memory store or extend user object)
        // For simplicity, we'll just return the token (in production, send via email)
        // and use a simple token verification

        // Save token to user record temporarily
        const fs = require("fs");
        const path = require("path");
        const DB_PATH = path.join(process.cwd(), "db.json");
        const dbData = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
        const userIndex = dbData.users.findIndex((u: any) => u.id === user.id);
        if (userIndex !== -1) {
            dbData.users[userIndex].resetToken = resetToken;
            dbData.users[userIndex].resetTokenExpiry = resetTokenExpiry;
            fs.writeFileSync(DB_PATH, JSON.stringify(dbData, null, 2));
        }

        res.json({
            message: "Password reset token generated",
            // In production, this would be sent via email
            // For demo purposes, returning the token directly
            resetToken: resetToken,
            note: "In production, this would be sent via email"
        });
    } catch (error) {
        console.error("Forgot password error:", error);
        res.status(500).json({ message: "Server error during password reset request" });
    }
});

// Reset password using token
router.post("/reset-password", async (req: Request, res: Response) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({ message: "Token and new password are required" });
        }

        // Read database and find user with this token
        const fs = require("fs");
        const path = require("path");
        const DB_PATH = path.join(process.cwd(), "db.json");
        const dbData = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));

        const userIndex = dbData.users.findIndex((u: any) =>
            u.resetToken === token && u.resetTokenExpiry && new Date(u.resetTokenExpiry) > new Date()
        );

        if (userIndex === -1) {
            return res.status(400).json({ message: "Invalid or expired reset token" });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update user password and clear reset token
        dbData.users[userIndex].password = hashedPassword;
        dbData.users[userIndex].resetToken = null;
        dbData.users[userIndex].resetTokenExpiry = null;

        fs.writeFileSync(DB_PATH, JSON.stringify(dbData, null, 2));

        res.json({ message: "Password reset successful" });
    } catch (error) {
        console.error("Reset password error:", error);
        res.status(500).json({ message: "Server error during password reset" });
    }
});

// Get current user
router.get("/me", authenticateToken, (req: AuthRequest, res: Response) => {
    try {
        const user = db.getUserById(req.user!.id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } });
    } catch (error) {
        console.error("Get user error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

export default router;