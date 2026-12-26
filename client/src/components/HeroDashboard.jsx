import { LazyMotion, domAnimation, m, useReducedMotion } from 'framer-motion';
import { Search, TrendingUp, Eye } from 'lucide-react';

const Float = ({ children, className, delay = 0 }) => {
  const still = useReducedMotion();
  return <m.div className={`absolute rounded-2xl bg-white p-3 shadow-soft ${className}`} animate={still ? undefined : { y: [0, -10, 0] }} transition={{ duration: 5, repeat: Infinity, delay, ease: 'easeInOut' }}>{children}</m.div>;
};

export default function HeroDashboard() {
  return (
    <LazyMotion features={domAnimation}>
      <div className="relative mx-auto w-full max-w-lg py-8 [perspective:1400px]" role="img" aria-label="Demo illustration of an SEO analytics dashboard">
        <div className="rounded-3xl border border-white bg-white/90 p-5 shadow-soft transition-transform duration-500 lg:[transform:rotateY(-7deg)_rotateX(3deg)] lg:hover:[transform:none]" aria-hidden="true">
          <div className="flex items-center justify-between"><span className="font-display font-bold text-forest">Organic traffic</span><span className="chip">Demo data</span></div>
          <svg viewBox="0 0 400 160" className="mt-4 w-full">
            {[30, 70, 110, 150].map((y) => <line key={y} x1="0" x2="400" y1={y} y2={y} stroke="#E8F7E5" />)}
            <path d="M0 140 C40 130 60 138 100 115 S160 110 200 88 S260 95 300 55 S360 45 400 18 V160 H0Z" fill="#A8E6A3" opacity=".25" />
            <path className="draw" d="M0 140 C40 130 60 138 100 115 S160 110 200 88 S260 95 300 55 S360 45 400 18" fill="none" stroke="#173D2B" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-paper p-3">
              <p className="text-xs text-ink/60">Keyword positions</p>
              {[['local seo agency', 3], ['seo audit', 5], ['geo services', 8]].map(([k, r]) => <p key={k} className="mt-1.5 flex justify-between text-xs"><span>{k}</span><b className="text-forest">#{r}</b></p>)}
            </div>
            <div className="rounded-2xl bg-paper p-3">
              <p className="text-xs text-ink/60">Monthly growth</p>
              <div className="mt-2 flex h-14 items-end gap-1.5">{[30, 42, 38, 55, 64, 78, 95].map((h, i) => <span key={h} className="grow-bar flex-1 rounded-t bg-forest" style={{ height: `${h}%`, animationDelay: `${i * 90}ms`, opacity: 0.4 + i * 0.1 }} />)}</div>
            </div>
          </div>
        </div>
        <Float className="-left-1 top-0 flex items-center gap-2 md:-left-6"><Eye size={18} className="text-forest" /><span className="text-xs">Visibility<br /><b className="text-base">72%</b></span></Float>
        <Float className="-right-1 top-1/3 flex items-center gap-2 md:-right-6" delay={1.2}><TrendingUp size={18} className="text-forest" /><span className="text-xs">Clicks<br /><b className="text-base">+38%</b></span></Float>
        <Float className="bottom-0 left-8 flex items-center gap-2" delay={2.1}><Search size={18} className="text-forest" /><span className="text-xs font-semibold">Demo: illustrative figures only</span></Float>
      </div>
    </LazyMotion>
  );
}
