import { Router, Request, Response } from "express";
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const router = Router();

// Generate Bakong KHQR payment
router.post("/khqr", (req: Request, res: Response) => {
    try {
        const { amount, currency = "USD", billNumber } = req.body;

        if (!amount) {
            return res.status(400).json({ message: "Amount is required" });
        }

        // Path to the Python script - use process.cwd() to get server directory
        const scriptPath = path.join(process.cwd(), "scripts", "generate_khqr.py");

        // Call Python script
        const python = spawn("python", [
            scriptPath,
            amount.toString(),
            currency,
            billNumber || ""
        ]);

        let result = "";
        let error = "";

        python.stdout.on("data", (data) => {
            result += data.toString();
        });

        python.stderr.on("data", (data) => {
            error += data.toString();
        });

        python.on("close", (code) => {
            if (code !== 0) {
                console.error("Python script error:", error);
                return res.status(500).json({ message: "Failed to generate QR code" });
            }

            try {
                const qrData = JSON.parse(result);
                res.json(qrData);
            } catch (parseError) {
                console.error("Parse error:", parseError, result);
                res.status(500).json({ message: "Invalid QR data" });
            }
        });
    } catch (error) {
        console.error("Generate QR error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

export default router;