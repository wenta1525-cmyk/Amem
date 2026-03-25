import telegramImg from "@/assets/telegram-premium.png";
import spotifyImg from "@/assets/spotify-premium.png";
import canvaImg from "@/assets/canva-pro.png";
import youtubeImg from "@/assets/youtube-premium.png";

export interface Product {
  id: string;
  name: string;
  description: string;
  image: string;
  category: string;
  plans: Plan[];
  features: string[];
}

export interface Plan {
  duration: string;
  months: number;
  priceUSD: number;
  priceKHR: number;
}

export const products: Product[] = [
  {
    id: "telegram-premium",
    name: "Telegram Premium",
    description: "Unlock exclusive features: faster downloads, no ads, unique stickers, 4GB uploads, and more.",
    image: telegramImg,
    category: "Social Media",
    features: ["No Ads", "4GB File Uploads", "Faster Downloads", "Unique Stickers & Reactions", "Premium Badge"],
    plans: [
      { duration: "1 Month", months: 1, priceUSD: 4.99, priceKHR: 20400 },
      { duration: "3 Months", months: 3, priceUSD: 12.99, priceKHR: 53100 },
      { duration: "12 Months", months: 12, priceUSD: 39.99, priceKHR: 163500 },
    ],
  },
  {
    id: "spotify-premium",
    name: "Spotify Premium",
    description: "Ad-free music, offline downloads, and unlimited skips on all your favorite tracks.",
    image: spotifyImg,
    category: "Streaming",
    features: ["Ad-Free Listening", "Offline Downloads", "Unlimited Skips", "High Quality Audio", "Listen Anywhere"],
    plans: [
      { duration: "1 Month", months: 1, priceUSD: 5.99, priceKHR: 24500 },
      { duration: "3 Months", months: 3, priceUSD: 15.99, priceKHR: 65400 },
      { duration: "12 Months", months: 12, priceUSD: 54.99, priceKHR: 224900 },
    ],
  },
  {
    id: "canva-pro",
    name: "Canva Pro",
    description: "Access premium templates, brand kits, background remover and 100+ million stock photos.",
    image: canvaImg,
    category: "Design",
    features: ["Premium Templates", "Brand Kit", "Background Remover", "100M+ Stock Photos", "Magic Resize"],
    plans: [
      { duration: "1 Month", months: 1, priceUSD: 6.99, priceKHR: 28600 },
      { duration: "3 Months", months: 3, priceUSD: 18.99, priceKHR: 77700 },
      { duration: "12 Months", months: 12, priceUSD: 59.99, priceKHR: 245400 },
    ],
  },
  {
    id: "youtube-premium",
    name: "YouTube Premium",
    description: "Watch videos ad-free, play in the background, and download for offline viewing.",
    image: youtubeImg,
    category: "Streaming",
    features: ["No Ads", "Background Play", "Offline Downloads", "YouTube Music", "Picture-in-Picture"],
    plans: [
      { duration: "1 Month", months: 1, priceUSD: 5.49, priceKHR: 22500 },
      { duration: "3 Months", months: 3, priceUSD: 14.49, priceKHR: 59300 },
      { duration: "12 Months", months: 12, priceUSD: 49.99, priceKHR: 204500 },
    ],
  },
];
