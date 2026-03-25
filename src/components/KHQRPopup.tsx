import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

interface KHQRPopupProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    qrImage?: string;
}

const TIMER_SECONDS = 300; // 5 minutes

export function KHQRPopup({ open, onClose, onSuccess, qrImage }: KHQRPopupProps) {
    const isMobile = useIsMobile();
    const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        if (!open) {
            setTimeLeft(TIMER_SECONDS);
            setShowSuccess(false);
            return;
        }
        const interval = setInterval(() => {
            setTimeLeft((t) => {
                if (t <= 1) {
                    clearInterval(interval);
                    // Auto-trigger success when timer expires
                    setShowSuccess(true);
                    setTimeout(() => {
                        onSuccess();
                    }, 2500);
                    return 0;
                }
                return t - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [open, onSuccess]);

    const formatTime = useCallback((s: number) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${sec.toString().padStart(2, "0")}`;
    }, []);

    if (!open) return null;

    const successContent = (
        <div className="flex flex-col items-center text-center py-6 px-4">
            <div className="w-40 h-40 mb-6 animate-bounce-once">
                <svg viewBox="0 0 120 120" className="w-full h-full">
                    <circle cx="60" cy="60" r="54" fill="none" stroke="#28a745" strokeWidth="4" opacity="0.2" />
                    <circle cx="60" cy="60" r="54" fill="none" stroke="#28a745" strokeWidth="4"
                        strokeDasharray="340" strokeDashoffset="0" className="animate-draw-check" />
                    <path d="M35 60 L52 77 L85 44" fill="none" stroke="#28a745" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"
                        strokeDasharray="228" strokeDashoffset="0" className="animate-draw-check" />
                </svg>
            </div>
            <h3 className="text-2xl font-bold text-green-600 mb-2">Payment Successful!</h3>
            <p className="text-sm text-muted-foreground">Your order has been confirmed.</p>
        </div>
    );

    const qrContent = (
        <div className="flex flex-col items-center">
            {/* QR Card */}
            <div className="w-[320px] bg-card rounded-[20px] shadow-lg overflow-hidden border border-border">
                {/* QR Section */}
                <div className="p-6 border-b border-dashed border-border">
                    <div className="w-[290px] h-[290px] mx-auto">
                        {qrImage ? (
                            <img src={qrImage} alt="KHQR Code" className="w-full h-full object-contain bg-white rounded-lg" />
                        ) : (
                            <div className="w-full h-full bg-[repeating-conic-gradient(hsl(var(--foreground))_0%_25%,hsl(var(--card))_0%_50%)] bg-[length:16px_16px] rounded-lg" />
                        )}
                    </div>
                </div>

                {/* Timer */}
                <div className="flex items-center justify-end gap-1.5 px-5 py-3">
                    <svg className="w-4 h-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                    </svg>
                    <span className="text-base font-bold text-foreground tabular-nums">{formatTime(timeLeft)}</span>
                </div>
            </div>
        </div>
    );

    // Desktop popup
    if (!isMobile) {
        return (
            <AnimatePresence>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[9999] flex items-center justify-center bg-foreground/50 backdrop-blur-sm"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3 }}
                        className="bg-card rounded-3xl p-6 shadow-2xl relative min-w-[420px]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 w-9 h-9 bg-muted rounded-full flex items-center justify-center hover:bg-border transition-colors"
                        >
                            <X className="h-4 w-4 text-foreground" />
                        </button>
                        {showSuccess ? successContent : qrContent}
                    </motion.div>
                </motion.div>
            </AnimatePresence>
        );
    }

    // Mobile bottom sheet
    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[9999] flex items-end bg-foreground/50 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ type: "tween", duration: 0.3 }}
                    className="w-full bg-card rounded-t-[20px] p-6 pb-8"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="w-10 h-1.5 bg-border rounded-full mx-auto mb-4 cursor-pointer" onClick={onClose} />
                    {showSuccess ? successContent : qrContent}
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
