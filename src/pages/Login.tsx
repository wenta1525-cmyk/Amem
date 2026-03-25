import Layout from "@/components/Layout";
import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, User } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const Login = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (isRegister) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }

      // Redirect to checkout if returning from there, otherwise go to shop
      const returnTo = searchParams.get("returnTo");
      if (returnTo) {
        navigate(returnTo);
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className="container mx-auto flex max-w-sm flex-col items-center px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full rounded-2xl border border-border bg-card p-6 shadow-card">
          <h1 className="mb-6 text-center text-xl font-bold">{isRegister ? "បង្កើតគណនី" : "សូមស្វាគមន៍"}</h1>

          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            {isRegister && (
              <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary px-4 py-3">
                <User className="h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="ឈ្មោះពេញ"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                  required={isRegister}
                />
              </div>
            )}
            <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary px-4 py-3">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <input
                type="email"
                placeholder="អ៊ីមែល"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                required
              />
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary px-4 py-3">
              <Lock className="h-4 w-4 text-muted-foreground" />
              <input
                type="password"
                placeholder="ពាក្យសម្ងាត់"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                required
              />
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl gradient-primary py-3.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {isLoading ? "កំពុងផ្ទុក..." : isRegister ? "ចុះឈ្មោះ" : "ចូល"}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-muted-foreground">
            {isRegister ? "មានគណនីរួចហើយ?" : "មិនទាន់មានគណនី?"}{" "}
            <button onClick={() => setIsRegister(!isRegister)} className="font-medium text-primary hover:underline">
              {isRegister ? "ចូល" : "ចុះឈ្មោះ"}
            </button>
          </p>
        </motion.div>
      </div>
    </Layout>
  );
};

export default Login;
