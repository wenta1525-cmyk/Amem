import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2, QrCode, CheckCircle2 } from "lucide-react";
import Layout from "@/components/Layout";
import { useProduct } from "@/hooks/useProducts";
import { useOrders } from "@/hooks/useOrders";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { KHQRPopup } from "@/components/KHQRPopup";

const API_URL = "http://localhost:3001/api";

interface QRData {
  qr_data: string;
  qr_image: string;
  expiration: number;
}

const Checkout = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createOrder, loading: orderLoading } = useOrders();
  const planIndex = parseInt(searchParams.get("plan") || "0");

  const { product, loading } = useProduct(id || "");
  const [selectedPlan, setSelectedPlan] = useState(planIndex);
  const [formData, setFormData] = useState({
    email: user?.email || "",
    name: user?.name || "",
    telegram: "",
    phone: "",
    notes: "",
  });
  const [paymentMethod, setPaymentMethod] = useState<"khqr">("khqr");
  const [submitted, setSubmitted] = useState(false);
  const [qrData, setQrData] = useState<QRData | null>(null);
  const [generatingQR, setGeneratingQR] = useState(false);
  const [showKHQRModal, setShowKHQRModal] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({ ...prev, email: user.email, name: user.name }));
    }
  }, [user]);

  if (loading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <div className="h-96 animate-pulse rounded-2xl bg-secondary" />
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="container mx-auto flex flex-col items-center gap-4 px-4 py-20">
          <p className="text-muted-foreground">ផលិតផលមិនត្រូវបានរកឃើញ។</p>
        </div>
      </Layout>
    );
  }

  const plan = product.plans[selectedPlan];

  const generateKHQR = async (amount: number) => {
    setGeneratingQR(true);
    try {
      const res = await fetch(`${API_URL}/payment/khqr`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, currency: "USD" }),
      });
      const data = await res.json();
      setQrData(data);
    } catch (err) {
      console.error("Failed to generate QR:", err);
    } finally {
      setGeneratingQR(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      navigate("/login?redirect=/checkout/" + product.id + "?plan=" + selectedPlan);
      return;
    }

    try {
      await createOrder({
        productId: product.id,
        planIndex: selectedPlan,
        ...formData,
        paymentMethod,
      });

      // If KHQR payment, generate QR code and show modal
      if (paymentMethod === "khqr") {
        await generateKHQR(plan.priceUSD);
        setShowKHQRModal(true);
      } else {
        setSubmitted(true);
      }
    } catch (err) {
      console.error("Order creation failed:", err);
    }
  };

  if (submitted) {
    return (
      <Layout>
        <div className="container mx-auto flex flex-col items-center gap-6 px-4 py-20 text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex h-20 w-20 items-center justify-center rounded-full bg-accent/20">
            <CheckCircle2 className="h-10 w-10 text-accent" />
          </motion.div>

          <div>
            <h2 className="text-2xl font-bold">ការបញ្ជាទិញបានជោគជ័យ!</h2>
            <p className="text-muted-foreground mt-2">យើងនឹងទំនាក់ទំនងអ្នកក្នុងរយៈពេល 24 ម៉ោង។</p>
          </div>

          <div className="flex gap-4">
            <button onClick={() => navigate("/orders")} className="rounded-xl border border-border px-6 py-3 text-sm hover:bg-secondary">មើលការបញ្ជាទិញ</button>
            <button onClick={() => navigate("/")} className="rounded-xl gradient-primary px-6 py-3 text-sm font-medium text-primary-foreground">បន្តទិញ</button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <h1 className="mb-8 text-2xl font-bold">ទូទាត់ប្រាក់</h1>

        <div className="grid gap-8 lg:grid-cols-3">
          <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-2">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-border bg-card p-6">
              <h2 className="mb-4 text-lg font-semibold">ព័ត៌មានទំនាក់ទំនង</h2>
              <div className="grid gap-4">
                <div>
                  <label className="mb-1 block text-sm text-muted-foreground">ឈ្មោះ</label>
                  <input required type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full rounded-lg border border-border bg-background px-4 py-2.5 outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-muted-foreground">អ៊ីមែល *</label>
                  <input required type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full rounded-lg border border-border bg-background px-4 py-2.5 outline-none focus:border-primary" />
                  <p className="mt-1 text-xs text-muted-foreground">ព័ត៌មានការជាវនឹងត្រូវបានផ្ញើទៅអ៊ីមែលនេះ</p>
                </div>
                <div>
                  <label className="mb-1 block text-sm text-muted-foreground">Telegram Username *</label>
                  <input required type="text" value={formData.telegram} onChange={(e) => setFormData({ ...formData, telegram: e.target.value })} className="w-full rounded-lg border border-border bg-background px-4 py-2.5 outline-none focus:border-primary" placeholder="@username" />
                </div>
                <div>
                  <label className="mb-1 block text-sm text-muted-foreground">លេខទូរស័ព្ទ</label>
                  <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full rounded-lg border border-border bg-background px-4 py-2.5 outline-none focus:border-primary" placeholder="+855..." />
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-2xl border border-border bg-card p-6">
              <h2 className="mb-4 text-lg font-semibold">វិធីសាស្ត្រទូទាត់</h2>
              <div className="space-y-3">
                <button type="button" onClick={() => setPaymentMethod("khqr")} className={cn("w-full rounded-xl border-2 p-4 text-left transition-all", paymentMethod === "khqr" ? "border-primary bg-primary/5" : "border-border")}>
                  <span className="block font-medium flex items-center gap-2">
                    <QrCode className="h-4 w-4 text-blue-500" />
                    Bakong KHQR
                  </span>
                  <span className="text-xs text-muted-foreground">បង់ប្រាក់ភ្លាមៗតាមកម្មវិធី Bakong</span>
                </button>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="rounded-2xl border border-border bg-card p-6">
              <h2 className="mb-4 text-lg font-semibold">ចំណាំ (មិនទាមទារ)</h2>
              <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} rows={3} className="w-full rounded-lg border border-border bg-background px-4 py-2.5 outline-none focus:border-primary" placeholder="សំណើរពិសេស..." />
            </motion.div>
          </form>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-6">
              <h2 className="mb-4 text-lg font-semibold">សេចក្តីសង្ខេបការបញ្ជាទិញ</h2>
              <div className="mb-4 flex gap-4">
                <img src={product.image} alt={product.name} className="h-16 w-16 rounded-lg object-contain bg-secondary p-2" />
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-muted-foreground">{plan.duration}</p>
                </div>
              </div>

              <div className="space-y-2 border-t border-border pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">ចំណាយ</span>
                  <span>${plan.priceUSD}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">ដំណើរការ</span>
                  <span>$0.00</span>
                </div>
                <div className="flex justify-between border-t border-border pt-2 text-lg font-bold">
                  <span>សរុប</span>
                  <span>${plan.priceUSD}</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={orderLoading || generatingQR}
              className="w-full rounded-xl gradient-primary py-4 text-base font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed"
            >
              {orderLoading || generatingQR ? <Loader2 className="mx-auto h-5 w-5 animate-spin" /> : `បង់ ${plan.priceUSD}`}
            </button>
          </motion.div>
        </div>
      </div>

      {/* KHQR Popup */}
      <KHQRPopup
        open={showKHQRModal}
        onClose={() => setShowKHQRModal(false)}
        onSuccess={() => {
          setShowKHQRModal(false);
          setSubmitted(true);
        }}
        qrImage={qrData?.qr_image}
      />
    </Layout>
  );
};

export default Checkout;
