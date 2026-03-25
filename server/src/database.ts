import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

const DB_PATH = path.join(process.cwd(), "db.json");

interface User {
    id: string;
    email: string;
    password: string;
    name: string;
    role: "user" | "admin";
    createdAt: string;
}

interface Plan {
    id: string;
    productId: string;
    duration: string;
    months: number;
    priceUSD: number;
    priceKHR: number;
}

interface Product {
    id: string;
    name: string;
    description: string;
    image: string;
    category: string;
    features: string[];
    createdAt: string;
    plans?: Plan[];
}

interface Order {
    id: string;
    userId: string | null;
    productId: string;
    planId: string;
    email: string;
    amount: number;
    status: "pending" | "paid" | "cancelled";
    planDuration: string;
    createdAt: string;
}

interface Database {
    users: User[];
    products: Product[];
    plans: Plan[];
    orders: Order[];
}

// Initialize database
let db: Database;

function loadDatabase(): Database {
    if (fs.existsSync(DB_PATH)) {
        const data = fs.readFileSync(DB_PATH, "utf-8");
        return JSON.parse(data);
    }
    return { users: [], products: [], plans: [], orders: [] };
}

function saveDatabase(): void {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

// Initialize or load database
db = loadDatabase();

// Seed initial data if empty
if (db.products.length === 0) {
    console.log("Seeding initial products...");

    const products = [
        {
            id: uuidv4(),
            name: "Telegram Premium",
            description: "Unlock exclusive features including increased file limits, faster downloads, and premium stickers.",
            image: "/src/assets/telegram-premium.png",
            category: "Social Media",
            features: ["Increased file size limit (up to 4GB)", "Faster downloads", "Premium stickers & reactions", "No ads", "Priority support"],
            createdAt: new Date().toISOString()
        },
        {
            id: uuidv4(),
            name: "Spotify Premium",
            description: "Enjoy ad-free music, offline downloads, and high-quality audio streaming.",
            image: "/src/assets/spotify-premium.png",
            category: "Streaming",
            features: ["Ad-free music streaming", "Offline downloads", "High quality audio", "Unlimited skips", "Listen with friends"],
            createdAt: new Date().toISOString()
        },
        {
            id: uuidv4(),
            name: "Canva Pro",
            description: "Create stunning designs with premium tools, unlimited storage, and advanced features.",
            image: "/src/assets/canva-pro.png",
            category: "Design",
            features: ["Unlimited folders", "Premium templates", "Brand Kit", "Background remover", "Resize with one click"],
            createdAt: new Date().toISOString()
        },
        {
            id: uuidv4(),
            name: "YouTube Premium",
            description: "Watch videos ad-free, download for offline viewing, and access YouTube Music.",
            image: "/src/assets/youtube-premium.png",
            category: "Streaming",
            features: ["Ad-free videos", "Background play", "Offline downloads", "YouTube Music included", "Access to YouTube Originals"],
            createdAt: new Date().toISOString()
        }
    ];

    const plansData = [
        { duration: "1 Month", months: 1, priceUSD: 4.99, priceKHR: 20000 },
        { duration: "3 Months", months: 3, priceUSD: 12.99, priceKHR: 52000 },
        { duration: "12 Months", months: 12, priceUSD: 39.99, priceKHR: 160000 }
    ];

    // Add products and plans
    for (const product of products) {
        db.products.push(product);
        for (const plan of plansData) {
            db.plans.push({
                id: uuidv4(),
                productId: product.id,
                duration: plan.duration,
                months: plan.months,
                priceUSD: plan.priceUSD,
                priceKHR: plan.priceKHR
            });
        }
    }

    // Create admin user
    const adminPassword = bcrypt.hashSync("admin123", 10);
    db.users.push({
        id: uuidv4(),
        email: "admin@khmer-connect.com",
        password: adminPassword,
        name: "Admin",
        role: "admin",
        createdAt: new Date().toISOString()
    });

    // Also create admin user with alternative email
    db.users.push({
        id: uuidv4(),
        email: "admin@khmerconnect.com",
        password: adminPassword,
        name: "Admin",
        role: "admin",
        createdAt: new Date().toISOString()
    });

    saveDatabase();
    console.log("Products and admin user seeded successfully!");
}

// Database helpers
export const database = {
    // Users
    getUsers: () => db.users,
    getUserById: (id: string) => db.users.find(u => u.id === id),
    getUserByEmail: (email: string) => db.users.find(u => u.email === email),
    createUser: (user: Omit<User, "id" | "createdAt">) => {
        const newUser: User = { ...user, id: uuidv4(), createdAt: new Date().toISOString() };
        db.users.push(newUser);
        saveDatabase();
        return newUser;
    },

    // Products
    getProducts: () => db.products,
    getProductById: (id: string) => db.products.find(p => p.id === id),
    createProduct: (product: Omit<Product, "id" | "createdAt" | "plans">) => {
        const newProduct: Product = { ...product, id: uuidv4(), createdAt: new Date().toISOString() };
        db.products.push(newProduct);
        saveDatabase();
        return newProduct;
    },
    updateProduct: (id: string, data: Partial<Product>) => {
        const index = db.products.findIndex(p => p.id === id);
        if (index !== -1) {
            db.products[index] = { ...db.products[index], ...data };
            saveDatabase();
        }
        return db.products[index];
    },
    deleteProduct: (id: string) => {
        db.products = db.products.filter(p => p.id !== id);
        db.plans = db.plans.filter(pl => pl.productId !== id);
        saveDatabase();
    },

    // Plans
    getPlansByProductId: (productId: string) => db.plans.filter(p => p.productId === productId),
    createPlan: (plan: Omit<Plan, "id">) => {
        const newPlan: Plan = { ...plan, id: uuidv4() };
        db.plans.push(newPlan);
        saveDatabase();
        return newPlan;
    },

    // Orders
    getOrders: () => db.orders,
    getOrderById: (id: string) => db.orders.find(o => o.id === id),
    getUserOrders: (userId: string) => db.orders.filter(o => o.userId === userId),
    createOrder: (order: Omit<Order, "id" | "createdAt">) => {
        const newOrder: Order = { ...order, id: uuidv4(), createdAt: new Date().toISOString() };
        db.orders.push(newOrder);
        saveDatabase();
        return newOrder;
    },
    updateOrder: (id: string, data: Partial<Order>) => {
        const index = db.orders.findIndex(o => o.id === id);
        if (index !== -1) {
            db.orders[index] = { ...db.orders[index], ...data };
            saveDatabase();
        }
        return db.orders[index];
    },

    // Stats
    getStats: () => {
        const totalRevenue = db.orders.filter(o => o.status === "paid").reduce((sum, o) => sum + o.amount, 0);
        const totalOrders = db.orders.length;
        const pendingPayments = db.orders.filter(o => o.status === "pending").reduce((sum, o) => sum + o.amount, 0);
        const totalUsers = db.users.filter(u => u.role === "user").length;
        const totalProducts = db.products.length;
        return { totalRevenue, totalOrders, pendingPayments, totalUsers, totalProducts };
    }
};

export { bcrypt, uuidv4 };
export default database;