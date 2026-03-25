import { motion } from "framer-motion";
import { Zap, Shield, CreditCard } from "lucide-react";

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 to-background">
      <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-background/40 to-background" />
      <div className="relative container mx-auto px-4 py-16 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-medium" style={{ color: "rgba(255, 255, 255, 1)" }}>
            🇰🇭 ហាងលក់ Premium លេខ១នៅកម្ពុជា
          </div>
          <h1 className="text-3xl font-bold tracking-tight md:text-5xl">
            ទិញ Subscription ឌីជីថល
          </h1>
          <p className="mt-4 text-sm text-muted-foreground md:text-base">
            Telegram, Spotify, YouTube & មានច្រើនទៀត — បញ្ជូនភ្លាម និងទូទាត់តាម ABA ឬ Bakong wallet ណាមួយ។
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="mx-auto mt-10 grid max-w-xl grid-cols-3 gap-4"
        >
          {[
            { icon: Zap, label: "ដឹកជញ្ជូនភ្លាម" },
            { icon: Shield, label: "សុវត្ថិភាព 100%" },
            { icon: CreditCard, label: "ទូទាត់តាម KHQR" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card/80 backdrop-blur-sm p-4 shadow-card">
              <Icon className="h-6 w-6 text-primary" />
              <span className="text-xs font-medium text-center">{label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
