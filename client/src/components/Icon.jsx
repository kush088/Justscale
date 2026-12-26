import { Search, MessageCircleQuestion, Sparkles, MapPin, Settings2, FileText, Link, ClipboardCheck, KeyRound, Megaphone, BarChart3, Target, TrendingUp, Handshake, Lightbulb, Wrench, Globe, Rocket, ShieldCheck, Zap, PenTool, Users, ShoppingCart, LineChart } from 'lucide-react';

export const ICONS = { Search, MessageCircleQuestion, Sparkles, MapPin, Settings2, FileText, Link, ClipboardCheck, KeyRound, Megaphone, BarChart3, Target, TrendingUp, Handshake, Lightbulb, Wrench, Globe, Rocket, ShieldCheck, Zap, PenTool, Users, ShoppingCart, LineChart };
export default function Icon({ name, ...props }) {
  const C = ICONS[name] || Sparkles;
  return <C aria-hidden="true" {...props} />;
}
const social = {
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>,
  linkedin: <><path d="M6 10v8M6 6v.01M11 18v-8M11 13a3.5 3.5 0 0 1 7 0v5" /><rect x="2" y="2" width="20" height="20" rx="3" /></>,
  x: <path d="M4 4l16 16M20 4L4 20" />,
  facebook: <path d="M15 3h-2a4 4 0 0 0-4 4v3H6v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2z" />,
  youtube: <><rect x="2" y="5" width="20" height="14" rx="4" /><path d="M10 9l5 3-5 3z" /></>,
};
export const SocialIcon = ({ name, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{social[name]}</svg>
);
