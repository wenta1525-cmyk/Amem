import { Link, useNavigate } from "react-router-dom";
import { User, Menu, X, LogOut } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <img src="https://img.freepik.com/premium-vector/kh-letter-logo-design-black-background-kh-creative-initials-letter-logo-concept-kh-letter-design-kh-white-letter-design-black-background-k-h-k-h-logo_229120-142412.jpg" alt="PremiumKH Logo" className="h-9 w-9 rounded-lg object-cover" />
          <span className="text-xl font-bold tracking-tight">PremiumKH</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link to="/" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">ទំព័រដើម</Link>
          <Link to="/products" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">ផលិតផល</Link>
          <Link to="/orders" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">ការបញ្ជាទិញ</Link>
          {user?.role === "admin" && (
            <Link to="/admin" className="text-sm font-medium text-primary transition-colors hover:text-primary/80">ផ្ទាំងគ្រប់គ្រង</Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="hidden items-center gap-3 md:flex">
              <span className="text-sm font-medium text-muted-foreground">{user.name}</span>
              <button
                onClick={handleLogout}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary transition-colors hover:bg-red-500/20 hover:text-red-500"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="hidden h-10 items-center gap-2 rounded-full gradient-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 md:flex">
              <User className="h-4 w-4" />
              ចូល
            </Link>
          )}
          <button onClick={() => setMenuOpen(!menuOpen)} className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary md:hidden">
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-border bg-background md:hidden"
          >
            <nav className="flex flex-col gap-1 p-4">
              <Link to="/" onClick={() => setMenuOpen(false)} className="rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-secondary">ទំព័រដើម</Link>
              <Link to="/products" onClick={() => setMenuOpen(false)} className="rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-secondary">ផលិតផល</Link>
              <Link to="/orders" onClick={() => setMenuOpen(false)} className="rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-secondary">ការបញ្ជាទិញ</Link>
              {user?.role === "admin" && (
                <Link to="/admin" onClick={() => setMenuOpen(false)} className="rounded-lg px-4 py-3 text-sm font-medium text-primary transition-colors hover:bg-secondary">ផ្ទាំងគ្រប់គ្រង</Link>
              )}
              {user ? (
                <>
                  <div className="rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground">
                    បានចូលជា: {user.name}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-red-500/10 px-4 py-3 text-center text-sm font-medium text-red-500"
                  >
                    <LogOut className="h-4 w-4" />
                    ចេញ
                  </button>
                </>
              ) : (
                <Link to="/login" onClick={() => setMenuOpen(false)} className="mt-2 rounded-lg gradient-primary px-4 py-3 text-center text-sm font-medium text-primary-foreground">ចូល / ចុះឈ្មោះ</Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
