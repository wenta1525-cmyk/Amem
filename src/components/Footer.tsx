import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="border-t border-border bg-card py-8">
    <div className="container mx-auto px-4">
      <div className="flex flex-col items-center gap-4 text-center md:flex-row md:justify-between md:text-left">
        <div>
          <span className="text-sm font-semibold">PremiumKH</span>
          <p className="text-xs text-muted-foreground">ទីកន្លែងលក់ Digital Subscriptions ល្អបំផុតនៅកម្ពុជា</p>
        </div>
        <div className="flex gap-6 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">ទំព័រដើម</Link>
          <Link to="/products" className="hover:text-foreground">ផលិតផល</Link>
          <Link to="/orders" className="hover:text-foreground">ការបញ្ជាទិញ</Link>
        </div>
        <p className="text-xs text-muted-foreground">© 2026 PremiumKH. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
