import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { renderToString } from "react-dom/server";
import { Link as Link$1, useLocation, NavLink, useNavigate, StaticRouter } from "react-router-dom";
import { useRef, useEffect, useState, lazy, Suspense } from "react";
import { LineChart, ShoppingCart, Users, PenTool, Zap, ShieldCheck, Rocket, Globe, Wrench, Lightbulb, Handshake, TrendingUp, Target, BarChart3, Megaphone, KeyRound, ClipboardCheck, Link, FileText, Settings2, MapPin, Sparkles, MessageCircleQuestion, Search, ChevronRight, ChevronDown, ArrowRight, X, Menu, Mail, Phone, MessageCircle, Eye, Star, CheckCircle2, Check, Link2, Loader2, Clock } from "lucide-react";
import { LazyMotion, domAnimation, useReducedMotion, m } from "framer-motion";
import { useForm } from "react-hook-form";
import axios from "axios";
const ICONS = { Search, MessageCircleQuestion, Sparkles, MapPin, Settings2, FileText, Link, ClipboardCheck, KeyRound, Megaphone, BarChart3, Target, TrendingUp, Handshake, Lightbulb, Wrench, Globe, Rocket, ShieldCheck, Zap, PenTool, Users, ShoppingCart, LineChart };
function Icon({ name, ...props }) {
  const C = ICONS[name] || Sparkles;
  return /* @__PURE__ */ jsx(C, { "aria-hidden": "true", ...props });
}
const social = {
  instagram: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "3", y: "3", width: "18", height: "18", rx: "5" }),
    /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "4" }),
    /* @__PURE__ */ jsx("path", { d: "M17.5 6.5h.01" })
  ] }),
  linkedin: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("path", { d: "M6 10v8M6 6v.01M11 18v-8M11 13a3.5 3.5 0 0 1 7 0v5" }),
    /* @__PURE__ */ jsx("rect", { x: "2", y: "2", width: "20", height: "20", rx: "3" })
  ] }),
  x: /* @__PURE__ */ jsx("path", { d: "M4 4l16 16M20 4L4 20" }),
  facebook: /* @__PURE__ */ jsx("path", { d: "M15 3h-2a4 4 0 0 0-4 4v3H6v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2z" }),
  youtube: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "2", y: "5", width: "20", height: "14", rx: "4" }),
    /* @__PURE__ */ jsx("path", { d: "M10 9l5 3-5 3z" })
  ] })
};
const SocialIcon = ({ name, size = 18 }) => /* @__PURE__ */ jsx("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: social[name] });
function imageProps(url, sizes = "100vw") {
  if (!url) return {};
  if (/-w1600\.webp$/.test(url)) {
    return { src: url, sizes, srcSet: [480, 960, 1600].map((w) => `${url.replace("-w1600", `-w${w}`)} ${w}w`).join(", ") };
  }
  if (url.includes("res.cloudinary.com") && url.includes("/upload/")) {
    const at = (w) => url.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${w}/`);
    return { src: at(960), sizes, srcSet: [480, 960, 1600].map((w) => `${at(w)} ${w}w`).join(", ") };
  }
  return { src: url };
}
const formatDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "";
function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.IntersectionObserver || el.getBoundingClientRect().top < window.innerHeight) return void 0;
    el.classList.add("reveal");
    el.style.transitionDelay = `${delay}ms`;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        el.classList.add("in");
        io.disconnect();
      }
    }, { threshold: 0.08 });
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);
  return /* @__PURE__ */ jsx("div", { ref, className, children });
}
function SmartLink({ to = "/", children, ...rest }) {
  if (/^(https?:|mailto:|tel:)/.test(to)) return /* @__PURE__ */ jsx("a", { href: to, rel: "noopener noreferrer", target: "_blank", ...rest, children });
  if (!to.startsWith("/") || to.startsWith("//")) return /* @__PURE__ */ jsx("a", { href: "#", ...rest, children });
  return /* @__PURE__ */ jsx(Link$1, { to, ...rest, children });
}
const Img = ({ src, alt = "", sizes, className = "", eager }) => src ? /* @__PURE__ */ jsx("img", { ...imageProps(src, sizes), alt, className, loading: eager ? "eager" : "lazy", decoding: "async" }) : /* @__PURE__ */ jsx("div", { className: `bg-gradient-to-br from-mint to-brand/60 ${className}`, "aria-hidden": "true" });
const Heading = ({ title, intro, center = true }) => /* @__PURE__ */ jsxs(Reveal, { className: `mb-12 ${center ? "mx-auto max-w-2xl text-center" : ""}`, children: [
  /* @__PURE__ */ jsx("h2", { className: "text-3xl font-extrabold md:text-4xl", children: title }),
  intro && /* @__PURE__ */ jsx("p", { className: "mt-4 text-ink/70", children: intro })
] });
function Breadcrumbs({ items }) {
  return /* @__PURE__ */ jsx("nav", { "aria-label": "Breadcrumb", className: "mb-5", children: /* @__PURE__ */ jsxs("ol", { className: "flex flex-wrap items-center gap-1 text-sm text-ink/60", children: [
    /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link$1, { to: "/", className: "hover:text-forest", children: "Home" }) }),
    items.map(([label, to]) => /* @__PURE__ */ jsxs("li", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ jsx(ChevronRight, { size: 14 }),
      to ? /* @__PURE__ */ jsx(Link$1, { to, className: "hover:text-forest", children: label }) : /* @__PURE__ */ jsx("span", { "aria-current": "page", className: "text-forest", children: label })
    ] }, label))
  ] }) });
}
const PageHero = ({ title, intro, crumbs, children }) => /* @__PURE__ */ jsx("section", { className: "bg-gradient-to-b from-mint to-paper pb-16 pt-32", children: /* @__PURE__ */ jsxs("div", { className: "wrap", children: [
  crumbs && /* @__PURE__ */ jsx(Breadcrumbs, { items: crumbs }),
  /* @__PURE__ */ jsx("h1", { className: "max-w-3xl text-4xl font-extrabold text-forest md:text-5xl", children: title }),
  intro && /* @__PURE__ */ jsx("p", { className: "mt-5 max-w-2xl text-lg text-ink/70", children: intro }),
  children
] }) });
function Faqs({ items, title = "Frequently asked questions" }) {
  if (!(items == null ? void 0 : items.length)) return null;
  return /* @__PURE__ */ jsx("section", { className: "py-16", children: /* @__PURE__ */ jsxs("div", { className: "wrap max-w-3xl", children: [
    /* @__PURE__ */ jsx(Heading, { title }),
    /* @__PURE__ */ jsx("div", { className: "space-y-3", children: items.map((f) => /* @__PURE__ */ jsxs("details", { className: "card group !p-0", children: [
      /* @__PURE__ */ jsxs("summary", { className: "flex cursor-pointer list-none items-center justify-between gap-4 p-5", children: [
        /* @__PURE__ */ jsx("h3", { className: "font-semibold", children: f.question }),
        /* @__PURE__ */ jsx(ChevronDown, { className: "shrink-0 transition group-open:rotate-180", size: 18 })
      ] }),
      /* @__PURE__ */ jsx("p", { className: "px-5 pb-5 text-ink/70", children: f.answer })
    ] }, f.question)) })
  ] }) });
}
function Cta({ data }) {
  if (!(data == null ? void 0 : data.heading)) return null;
  return /* @__PURE__ */ jsx("section", { className: "py-16", children: /* @__PURE__ */ jsx("div", { className: "wrap", children: /* @__PURE__ */ jsxs(Reveal, { className: "relative overflow-hidden rounded-[2rem] bg-forest px-6 py-16 text-center text-white", children: [
    /* @__PURE__ */ jsx("div", { className: "absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand/20 blur-3xl" }),
    /* @__PURE__ */ jsx("div", { className: "absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-brand/15 blur-3xl" }),
    /* @__PURE__ */ jsxs("div", { className: "relative", children: [
      /* @__PURE__ */ jsx("h2", { className: "mx-auto max-w-2xl text-3xl font-extrabold md:text-4xl", children: data.heading }),
      /* @__PURE__ */ jsx("p", { className: "mx-auto mt-4 max-w-xl text-mint/80", children: data.description }),
      /* @__PURE__ */ jsxs(SmartLink, { to: data.buttonUrl, className: "btn-brand mt-8", children: [
        data.buttonLabel,
        " ",
        /* @__PURE__ */ jsx(ArrowRight, { size: 16 })
      ] })
    ] })
  ] }) }) });
}
function phoneDigits(value) {
  const raw = String(value || "").trim();
  const d = raw.replace(/\D/g, "");
  if (raw.startsWith("+")) return d;
  if (/^0?[6-9]\d{9}$/.test(d)) return `91${d.slice(-10)}`;
  return d;
}
const telUrl = (n) => `tel:+${phoneDigits(n)}`;
const whatsappUrl = (n) => `https://wa.me/${phoneDigits(n)}`;
const Logo = ({ settings = {} }) => (settings == null ? void 0 : settings.logo) ? /* @__PURE__ */ jsx(
  "img",
  {
    src: settings.logo,
    alt: settings.siteName || "JustScale",
    className: "h-9 w-auto"
  }
) : /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-2 font-display text-xl font-extrabold text-forest", children: [
  /* @__PURE__ */ jsx(
    "img",
    {
      src: "/favicon.svg",
      alt: "",
      width: "32",
      height: "32"
    }
  ),
  (settings == null ? void 0 : settings.siteName) || "JustScale"
] });
function PublicLayout({ global, children }) {
  const settings = (global == null ? void 0 : global.settings) || {};
  const navigation = (global == null ? void 0 : global.navigation) || {};
  const services2 = Array.isArray(global == null ? void 0 : global.services) ? global.services : [];
  const footerLinks = Array.isArray(settings.footerLinks) ? settings.footerLinks : [];
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  const items = (Array.isArray(navigation.items) ? navigation.items : []).filter((i) => i && i.enabled !== false);
  const socials = Object.entries(settings.social || {}).filter(
    ([, url]) => /^https?:\/\//.test(url || "")
  );
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      "a",
      {
        href: "#main",
        className: "sr-only z-[60] rounded-lg bg-forest p-3 text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3",
        children: "Skip to content"
      }
    ),
    /* @__PURE__ */ jsx("header", { className: "fixed inset-x-0 top-3 z-50", children: /* @__PURE__ */ jsx("div", { className: "wrap", children: /* @__PURE__ */ jsxs(
      "nav",
      {
        "aria-label": "Main",
        className: "rounded-2xl border border-forest/5 bg-white/95 px-4 py-3 shadow-soft backdrop-blur",
        children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-4", children: [
            /* @__PURE__ */ jsx(Link$1, { to: "/", "aria-label": "JustScale home", children: /* @__PURE__ */ jsx(Logo, { settings }) }),
            /* @__PURE__ */ jsx("ul", { className: "hidden items-center gap-6 lg:flex", children: items.map((i, index) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(
              NavLink,
              {
                to: i.url,
                end: i.url === "/",
                className: ({ isActive }) => `text-sm font-medium hover:text-forest ${isActive ? "text-forest underline decoration-brand decoration-4 underline-offset-8" : "text-ink/70"}`,
                children: i.label
              }
            ) }, `${i.label}-${index}`)) }),
            navigation.ctaLabel && navigation.ctaUrl && /* @__PURE__ */ jsx(
              SmartLink,
              {
                to: navigation.ctaUrl,
                className: "btn-dark hidden !py-2.5 lg:inline-flex",
                children: navigation.ctaLabel
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                className: "rounded-lg p-2 lg:hidden",
                onClick: () => setOpen(!open),
                "aria-expanded": open,
                "aria-controls": "mobile-menu",
                "aria-label": open ? "Close menu" : "Open menu",
                children: open ? /* @__PURE__ */ jsx(X, {}) : /* @__PURE__ */ jsx(Menu, {})
              }
            )
          ] }),
          /* @__PURE__ */ jsx(
            "div",
            {
              id: "mobile-menu",
              className: `grid transition-all duration-300 lg:hidden ${open ? "visible grid-rows-[1fr] pt-3" : "invisible grid-rows-[0fr]"}`,
              children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-1 overflow-hidden", children: [
                items.map((i, index) => /* @__PURE__ */ jsx(
                  NavLink,
                  {
                    to: i.url,
                    className: "rounded-lg px-3 py-2 text-sm font-medium hover:bg-mint",
                    children: i.label
                  },
                  `${i.label}-${index}`
                )),
                navigation.ctaLabel && navigation.ctaUrl && /* @__PURE__ */ jsx(
                  SmartLink,
                  {
                    to: navigation.ctaUrl,
                    className: "btn-dark mt-2",
                    children: navigation.ctaLabel
                  }
                )
              ] })
            }
          )
        ]
      }
    ) }) }),
    /* @__PURE__ */ jsx("main", { id: "main", className: "min-h-screen", children }),
    /* @__PURE__ */ jsxs("footer", { className: "mt-10 border-t border-forest/10 bg-paper pt-14", children: [
      /* @__PURE__ */ jsxs("div", { className: "wrap grid gap-10 md:grid-cols-4", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx(Logo, { settings }),
          /* @__PURE__ */ jsx("p", { className: "mt-3 text-sm font-semibold text-forest", children: settings.tagline || "From Search to Success." }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-ink/70", children: settings.footerAbout || "" })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { className: "mb-3 text-sm font-bold", children: "Services" }),
          /* @__PURE__ */ jsx("ul", { className: "space-y-2 text-sm text-ink/70", children: services2.slice(0, 6).map((s) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(
            Link$1,
            {
              className: "hover:text-forest",
              to: `/services/${s.slug}`,
              children: s.title
            }
          ) }, s.slug)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { className: "mb-3 text-sm font-bold", children: "Company" }),
          /* @__PURE__ */ jsx("ul", { className: "space-y-2 text-sm text-ink/70", children: [...items, ...footerLinks].map((i, index) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(
            SmartLink,
            {
              className: "hover:text-forest",
              to: i.url,
              children: i.label
            }
          ) }, `${i.label}-${index}`)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { className: "mb-3 text-sm font-bold", children: "Contact" }),
          /* @__PURE__ */ jsxs("ul", { className: "space-y-2 text-sm text-ink/70", children: [
            settings.email && /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(
              "a",
              {
                className: "flex gap-2",
                href: `mailto:${settings.email}`,
                children: [
                  /* @__PURE__ */ jsx(Mail, { size: 16 }),
                  settings.email
                ]
              }
            ) }),
            settings.phone && /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(
              "a",
              {
                className: "flex gap-2",
                href: telUrl(settings.phone),
                children: [
                  /* @__PURE__ */ jsx(Phone, { size: 16 }),
                  settings.phone
                ]
              }
            ) }),
            settings.address && /* @__PURE__ */ jsxs("li", { className: "flex gap-2", children: [
              /* @__PURE__ */ jsx(MapPin, { size: 16 }),
              settings.address
            ] }),
            /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link$1, { className: "underline", to: "/contact", children: "Send us a message" }) })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "mt-4 flex gap-2", children: socials.map(([name, url]) => /* @__PURE__ */ jsx(
            "a",
            {
              href: url,
              target: "_blank",
              rel: "noopener noreferrer",
              "aria-label": name,
              className: "rounded-full bg-mint p-2.5 text-forest hover:bg-brand",
              children: /* @__PURE__ */ jsx(SocialIcon, { name })
            },
            name
          )) })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("p", { className: "wrap mt-10 border-t border-forest/10 py-6 text-xs text-ink/70", children: [
        "© ",
        (/* @__PURE__ */ new Date()).getFullYear(),
        " ",
        settings.copyright || "JustScale"
      ] })
    ] }),
    settings.whatsapp && /* @__PURE__ */ jsx(
      "a",
      {
        href: whatsappUrl(settings.whatsapp),
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": "Chat on WhatsApp",
        className: "fixed bottom-5 right-5 z-40 rounded-full bg-forest p-4 text-brand shadow-soft transition hover:scale-110",
        children: /* @__PURE__ */ jsx(MessageCircle, {})
      }
    )
  ] });
}
const Float = ({ children, className, delay = 0 }) => {
  const still = useReducedMotion();
  return /* @__PURE__ */ jsx(m.div, { className: `absolute rounded-2xl bg-white p-3 shadow-soft ${className}`, animate: still ? void 0 : { y: [0, -10, 0] }, transition: { duration: 5, repeat: Infinity, delay, ease: "easeInOut" }, children });
};
function HeroDashboard() {
  return /* @__PURE__ */ jsx(LazyMotion, { features: domAnimation, children: /* @__PURE__ */ jsxs("div", { className: "relative mx-auto w-full max-w-lg py-8 [perspective:1400px]", role: "img", "aria-label": "Demo illustration of an SEO analytics dashboard", children: [
    /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-white bg-white/90 p-5 shadow-soft transition-transform duration-500 lg:[transform:rotateY(-7deg)_rotateX(3deg)] lg:hover:[transform:none]", "aria-hidden": "true", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
        /* @__PURE__ */ jsx("span", { className: "font-display font-bold text-forest", children: "Organic traffic" }),
        /* @__PURE__ */ jsx("span", { className: "chip", children: "Demo data" })
      ] }),
      /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 400 160", className: "mt-4 w-full", children: [
        [30, 70, 110, 150].map((y) => /* @__PURE__ */ jsx("line", { x1: "0", x2: "400", y1: y, y2: y, stroke: "#E8F7E5" }, y)),
        /* @__PURE__ */ jsx("path", { d: "M0 140 C40 130 60 138 100 115 S160 110 200 88 S260 95 300 55 S360 45 400 18 V160 H0Z", fill: "#A8E6A3", opacity: ".25" }),
        /* @__PURE__ */ jsx("path", { className: "draw", d: "M0 140 C40 130 60 138 100 115 S160 110 200 88 S260 95 300 55 S360 45 400 18", fill: "none", stroke: "#173D2B", strokeWidth: "3", strokeLinecap: "round" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl bg-paper p-3", children: [
          /* @__PURE__ */ jsx("p", { className: "text-xs text-ink/60", children: "Keyword positions" }),
          [["local seo agency", 3], ["seo audit", 5], ["geo services", 8]].map(([k, r]) => /* @__PURE__ */ jsxs("p", { className: "mt-1.5 flex justify-between text-xs", children: [
            /* @__PURE__ */ jsx("span", { children: k }),
            /* @__PURE__ */ jsxs("b", { className: "text-forest", children: [
              "#",
              r
            ] })
          ] }, k))
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-2xl bg-paper p-3", children: [
          /* @__PURE__ */ jsx("p", { className: "text-xs text-ink/60", children: "Monthly growth" }),
          /* @__PURE__ */ jsx("div", { className: "mt-2 flex h-14 items-end gap-1.5", children: [30, 42, 38, 55, 64, 78, 95].map((h, i) => /* @__PURE__ */ jsx("span", { className: "grow-bar flex-1 rounded-t bg-forest", style: { height: `${h}%`, animationDelay: `${i * 90}ms`, opacity: 0.4 + i * 0.1 } }, h)) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs(Float, { className: "-left-1 top-0 flex items-center gap-2 md:-left-6", children: [
      /* @__PURE__ */ jsx(Eye, { size: 18, className: "text-forest" }),
      /* @__PURE__ */ jsxs("span", { className: "text-xs", children: [
        "Visibility",
        /* @__PURE__ */ jsx("br", {}),
        /* @__PURE__ */ jsx("b", { className: "text-base", children: "72%" })
      ] })
    ] }),
    /* @__PURE__ */ jsxs(Float, { className: "-right-1 top-1/3 flex items-center gap-2 md:-right-6", delay: 1.2, children: [
      /* @__PURE__ */ jsx(TrendingUp, { size: 18, className: "text-forest" }),
      /* @__PURE__ */ jsxs("span", { className: "text-xs", children: [
        "Clicks",
        /* @__PURE__ */ jsx("br", {}),
        /* @__PURE__ */ jsx("b", { className: "text-base", children: "+38%" })
      ] })
    ] }),
    /* @__PURE__ */ jsxs(Float, { className: "bottom-0 left-8 flex items-center gap-2", delay: 2.1, children: [
      /* @__PURE__ */ jsx(Search, { size: 18, className: "text-forest" }),
      /* @__PURE__ */ jsx("span", { className: "text-xs font-semibold", children: "Demo: illustrative figures only" })
    ] })
  ] }) });
}
const ServiceGrid = ({ items }) => /* @__PURE__ */ jsx("div", { className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3", children: items.map((s, i) => /* @__PURE__ */ jsx(Reveal, { delay: i % 3 * 80, children: /* @__PURE__ */ jsxs("article", { className: "card lift group flex h-full flex-col", children: [
  /* @__PURE__ */ jsx("span", { className: "mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-mint text-forest transition group-hover:bg-forest group-hover:text-brand", children: /* @__PURE__ */ jsx(Icon, { name: s.icon, size: 22 }) }),
  /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold", children: s.title }),
  /* @__PURE__ */ jsx("p", { className: "mt-2 flex-1 text-sm text-ink/70", children: s.shortDescription }),
  /* @__PURE__ */ jsxs(Link$1, { to: `/services/${s.slug}`, className: "mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-forest", children: [
    "Learn More ",
    /* @__PURE__ */ jsxs("span", { className: "sr-only", children: [
      "about ",
      s.title
    ] }),
    /* @__PURE__ */ jsx(ArrowRight, { size: 15, className: "transition group-hover:translate-x-1" })
  ] })
] }) }, s._id)) });
const ProjectGrid = ({ items }) => /* @__PURE__ */ jsx("div", { className: "grid gap-6 md:grid-cols-2", children: items.map((p) => {
  var _a, _b;
  return /* @__PURE__ */ jsx(Reveal, { children: /* @__PURE__ */ jsxs("article", { className: "card lift flex h-full flex-col overflow-hidden !p-0", children: [
    /* @__PURE__ */ jsx(Img, { src: p.image, alt: ((_a = p.seo) == null ? void 0 : _a.imageAlt) || p.title, sizes: "(min-width:768px) 50vw, 100vw", className: "aspect-[16/10] w-full object-cover" }),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-1 flex-col p-6", children: [
      /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: [p.industry, p.serviceCategory].filter(Boolean).map((t) => /* @__PURE__ */ jsx("span", { className: "chip", children: t }, t)) }),
      /* @__PURE__ */ jsx("h3", { className: "mt-3 text-xl font-bold", children: p.title }),
      /* @__PURE__ */ jsx("p", { className: "mt-2 flex-1 text-sm text-ink/70", children: p.shortDescription }),
      ((_b = p.afterMetrics) == null ? void 0 : _b.length) > 0 && /* @__PURE__ */ jsx("dl", { className: "mt-4 flex flex-wrap gap-6", children: p.afterMetrics.slice(0, 3).map((m2) => /* @__PURE__ */ jsxs("div", { className: "flex flex-col-reverse", children: [
        /* @__PURE__ */ jsx("dt", { className: "text-xs text-ink/60", children: m2.label }),
        /* @__PURE__ */ jsx("dd", { className: "font-display text-xl font-bold text-forest", children: m2.value })
      ] }, m2.label)) }),
      /* @__PURE__ */ jsx(Link$1, { to: `/projects/${p.slug}`, className: "btn-light mt-5 self-start", children: "View Case Study" })
    ] })
  ] }) }, p._id);
}) });
const PostGrid = ({ items }) => /* @__PURE__ */ jsx("div", { className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3", children: items.map((p) => /* @__PURE__ */ jsxs("article", { className: "card lift flex flex-col overflow-hidden !p-0", children: [
  /* @__PURE__ */ jsx(Img, { src: p.image, alt: p.imageAlt || p.title, sizes: "(min-width:1024px) 33vw, 100vw", className: "aspect-[16/9] w-full object-cover" }),
  /* @__PURE__ */ jsxs("div", { className: "flex flex-1 flex-col p-6", children: [
    p.category && /* @__PURE__ */ jsx("span", { className: "chip self-start", children: p.category.name }),
    /* @__PURE__ */ jsx("h3", { className: "mt-3 text-lg font-bold", children: /* @__PURE__ */ jsx(Link$1, { to: `/blog/${p.slug}`, className: "hover:text-forest", children: p.title }) }),
    /* @__PURE__ */ jsx("p", { className: "mt-2 flex-1 text-sm text-ink/70", children: p.excerpt }),
    /* @__PURE__ */ jsxs("p", { className: "mt-4 text-xs text-ink/60", children: [
      p.authorName,
      " · ",
      /* @__PURE__ */ jsx("time", { dateTime: p.publishedAt, children: formatDate(p.publishedAt) }),
      " · ",
      p.readingTime,
      " min read"
    ] }),
    /* @__PURE__ */ jsxs(Link$1, { to: `/blog/${p.slug}`, className: "mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-forest", children: [
      "Read Article ",
      /* @__PURE__ */ jsxs("span", { className: "sr-only", children: [
        ": ",
        p.title
      ] }),
      /* @__PURE__ */ jsx(ArrowRight, { size: 15 })
    ] })
  ] })
] }, p._id)) });
const Testimonials = ({ items }) => /* @__PURE__ */ jsx("div", { className: "grid gap-5 md:grid-cols-3", children: items.map((t) => /* @__PURE__ */ jsxs("figure", { className: "card", children: [
  t.rating && /* @__PURE__ */ jsx("div", { className: "mb-3 flex gap-0.5 text-forest", role: "img", "aria-label": `${t.rating} out of 5 stars`, children: Array.from({ length: t.rating }, (_, i) => /* @__PURE__ */ jsx(Star, { size: 16, fill: "currentColor" }, i)) }),
  /* @__PURE__ */ jsxs("blockquote", { className: "text-ink/80", children: [
    "“",
    t.text,
    "”"
  ] }),
  /* @__PURE__ */ jsxs("figcaption", { className: "mt-5 flex items-center gap-3", children: [
    t.image && /* @__PURE__ */ jsx(Img, { src: t.image, alt: t.clientName, sizes: "48px", className: "h-11 w-11 rounded-full object-cover" }),
    /* @__PURE__ */ jsxs("span", { children: [
      /* @__PURE__ */ jsx("strong", { className: "block text-sm", children: t.clientName }),
      /* @__PURE__ */ jsx("span", { className: "text-xs text-ink/60", children: [t.designation, t.company].filter(Boolean).join(", ") })
    ] })
  ] })
] }, t._id)) });
const Highlight = ({ text = "", words = "" }) => {
  const list = words.split(",").map((w) => w.trim()).filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!list.length) return text;
  const parts = text.split(new RegExp(`(${list.join("|")})`, "gi"));
  return parts.map((p, i) => i % 2 ? /* @__PURE__ */ jsx("span", { className: "text-forest underline decoration-brand decoration-[6px] underline-offset-4", children: p }, i) : p);
};
const span = ["md:col-span-2", "", "", "md:col-span-2", "md:col-span-2", ""];
function Why({ why }) {
  var _a;
  if (!((_a = why == null ? void 0 : why.items) == null ? void 0 : _a.length)) return null;
  return /* @__PURE__ */ jsx("section", { className: "bg-paper py-20", children: /* @__PURE__ */ jsxs("div", { className: "wrap", children: [
    /* @__PURE__ */ jsx(Heading, { title: why.heading }),
    /* @__PURE__ */ jsx("div", { className: "grid gap-5 md:grid-cols-3", children: why.items.map((w, i) => /* @__PURE__ */ jsx(Reveal, { className: span[i % 6], delay: i % 3 * 80, children: /* @__PURE__ */ jsxs("article", { className: `card lift group relative h-full overflow-hidden ${i % 6 === 0 ? "!bg-forest text-white" : i % 6 === 4 ? "!bg-mint" : ""}`, children: [
      /* @__PURE__ */ jsx("div", { className: "absolute -right-8 -top-8 h-32 w-32 rounded-full bg-brand/25 transition duration-500 group-hover:scale-150" }),
      /* @__PURE__ */ jsx(Icon, { name: w.icon, size: 28, className: "relative mb-8" }),
      /* @__PURE__ */ jsx("h3", { className: "relative text-xl font-bold", children: w.title }),
      /* @__PURE__ */ jsx("p", { className: "relative mt-2 text-sm opacity-75", children: w.description })
    ] }) }, w.title)) })
  ] }) });
}
function Process({ process }) {
  var _a;
  if (!((_a = process == null ? void 0 : process.steps) == null ? void 0 : _a.length)) return null;
  return /* @__PURE__ */ jsx("section", { className: "py-20", children: /* @__PURE__ */ jsxs("div", { className: "wrap", children: [
    /* @__PURE__ */ jsx(Heading, { title: process.heading }),
    /* @__PURE__ */ jsxs("ol", { className: "relative grid gap-8 md:grid-cols-4", children: [
      /* @__PURE__ */ jsx("li", { "aria-hidden": "true", className: "absolute left-[12%] right-[12%] top-8 hidden h-px bg-gradient-to-r from-brand via-forest/40 to-brand md:block" }),
      process.steps.map((s, i) => /* @__PURE__ */ jsx("li", { className: "relative text-center", children: /* @__PURE__ */ jsxs(Reveal, { delay: i * 120, children: [
        /* @__PURE__ */ jsx("span", { className: "mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-brand bg-white text-forest shadow-soft", children: /* @__PURE__ */ jsx(Icon, { name: s.icon, size: 24 }) }),
        /* @__PURE__ */ jsx("p", { className: "mt-4 text-sm font-bold text-forest/60", children: String(i + 1).padStart(2, "0") }),
        /* @__PURE__ */ jsx("h3", { className: "font-bold", children: s.title }),
        /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-ink/70", children: s.description })
      ] }) }, s.title))
    ] })
  ] }) });
}
function Home({ data }) {
  var _a;
  const { page } = data;
  const hero = page.hero || {};
  const sections = {
    services: data.services.length > 0 && /* @__PURE__ */ jsx("section", { className: "py-20", children: /* @__PURE__ */ jsxs("div", { className: "wrap", children: [
      /* @__PURE__ */ jsx(Heading, { title: page.servicesHeading, intro: page.servicesIntro }),
      /* @__PURE__ */ jsx(ServiceGrid, { items: data.services })
    ] }) }),
    why: /* @__PURE__ */ jsx(Why, { why: page.why }),
    projects: data.projects.length > 0 && /* @__PURE__ */ jsx("section", { className: "py-20", children: /* @__PURE__ */ jsxs("div", { className: "wrap", children: [
      /* @__PURE__ */ jsx(Heading, { title: page.projectsHeading }),
      /* @__PURE__ */ jsx(ProjectGrid, { items: data.projects }),
      /* @__PURE__ */ jsx("p", { className: "mt-10 text-center", children: /* @__PURE__ */ jsxs(Link$1, { to: "/projects", className: "btn-light", children: [
        "All projects ",
        /* @__PURE__ */ jsx(ArrowRight, { size: 16 })
      ] }) })
    ] }) }),
    process: /* @__PURE__ */ jsx(Process, { process: page.process }),
    testimonials: data.testimonials.length > 0 && /* @__PURE__ */ jsx("section", { className: "bg-paper py-20", children: /* @__PURE__ */ jsxs("div", { className: "wrap", children: [
      /* @__PURE__ */ jsx(Heading, { title: "What Clients Say" }),
      /* @__PURE__ */ jsx(Testimonials, { items: data.testimonials })
    ] }) }),
    faqs: /* @__PURE__ */ jsx(Faqs, { items: page.faqs }),
    blog: data.posts.length > 0 && /* @__PURE__ */ jsx("section", { className: "py-20", children: /* @__PURE__ */ jsxs("div", { className: "wrap", children: [
      /* @__PURE__ */ jsx(Heading, { title: "From the Blog" }),
      /* @__PURE__ */ jsx(PostGrid, { items: data.posts })
    ] }) }),
    cta: /* @__PURE__ */ jsx(Cta, { data: data.cta })
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("section", { className: "relative overflow-hidden bg-gradient-to-br from-mint via-mint/60 to-white pb-20 pt-32", children: [
      /* @__PURE__ */ jsx("div", { className: "absolute -left-32 top-20 h-96 w-96 rounded-full bg-brand/30 blur-3xl" }),
      /* @__PURE__ */ jsxs("div", { className: "wrap relative grid items-center gap-12 lg:grid-cols-2", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("p", { className: "inline-block rounded-full border border-forest/10 bg-white px-4 py-1.5 text-xs font-semibold text-forest", children: hero.label }),
          /* @__PURE__ */ jsxs("h1", { className: "mt-6 text-4xl font-extrabold leading-[1.1] md:text-5xl", children: [
            /* @__PURE__ */ jsx("span", { className: "block", children: /* @__PURE__ */ jsx(Highlight, { text: hero.headline1, words: hero.highlight }) }),
            " ",
            /* @__PURE__ */ jsx("span", { className: "block", children: /* @__PURE__ */ jsx(Highlight, { text: hero.headline2, words: hero.highlight }) })
          ] }),
          /* @__PURE__ */ jsx("p", { className: "mt-6 max-w-lg text-lg text-ink/70", children: hero.description }),
          /* @__PURE__ */ jsxs("div", { className: "mt-8 flex flex-wrap gap-3", children: [
            hero.primaryLabel && /* @__PURE__ */ jsxs(SmartLink, { to: hero.primaryUrl, className: "btn-dark", children: [
              hero.primaryLabel,
              " ",
              /* @__PURE__ */ jsx(ArrowRight, { size: 16 })
            ] }),
            hero.secondaryLabel && /* @__PURE__ */ jsx(SmartLink, { to: hero.secondaryUrl, className: "btn-light", children: hero.secondaryLabel })
          ] })
        ] }),
        /* @__PURE__ */ jsx(HeroDashboard, {})
      ] })
    ] }),
    ((_a = page.banner) == null ? void 0 : _a.enabled) && page.banner.text && /* @__PURE__ */ jsx(SmartLink, { to: page.banner.url || "/contact", className: "block bg-forest py-3 text-center text-sm font-medium text-white", children: page.banner.text }),
    (page.sections || []).filter((s) => s.enabled).map((s) => /* @__PURE__ */ jsx("div", { children: sections[s.key] }, s.key))
  ] });
}
function About({ data }) {
  var _a;
  const p = data.page;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHero, { title: p.heading, intro: p.description, crumbs: [["About Us"]] }),
    /* @__PURE__ */ jsxs("div", { className: "wrap space-y-14 py-16", children: [
      /* @__PURE__ */ jsx("div", { className: "prose-js max-w-3xl", dangerouslySetInnerHTML: { __html: p.intro || "" } }),
      /* @__PURE__ */ jsx("div", { className: "grid gap-5 md:grid-cols-2", children: [["Our Mission", p.mission], ["Our Vision", p.vision]].filter(([, t]) => t).map(([h, t]) => /* @__PURE__ */ jsx(Reveal, { children: /* @__PURE__ */ jsxs("div", { className: "card h-full !bg-mint", children: [
        /* @__PURE__ */ jsx("h2", { className: "text-2xl font-bold", children: h }),
        /* @__PURE__ */ jsx("p", { className: "mt-3 text-ink/75", children: t })
      ] }) }, h)) }),
      ((_a = p.values) == null ? void 0 : _a.length) > 0 && /* @__PURE__ */ jsxs("section", { children: [
        /* @__PURE__ */ jsx("h2", { className: "mb-6 text-2xl font-bold", children: "Core Values" }),
        /* @__PURE__ */ jsx("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4", children: p.values.map((v) => /* @__PURE__ */ jsxs("div", { className: "card lift", children: [
          /* @__PURE__ */ jsx("h3", { className: "font-bold text-forest", children: v.title }),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-ink/70", children: v.description })
        ] }, v.title)) })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "grid gap-10 md:grid-cols-2", children: [["Skills and Expertise", p.skills], ["Tools We Use", p.tools]].filter(([, l]) => l == null ? void 0 : l.length).map(([h, l]) => /* @__PURE__ */ jsxs("section", { children: [
        /* @__PURE__ */ jsx("h2", { className: "mb-4 text-2xl font-bold", children: h }),
        /* @__PURE__ */ jsx("ul", { className: "flex flex-wrap gap-2", children: l.map((x) => /* @__PURE__ */ jsx("li", { className: "chip !px-4 !py-2 !text-sm", children: x }, x)) })
      ] }, h)) }),
      p.approach && /* @__PURE__ */ jsxs("section", { className: "max-w-3xl", children: [
        /* @__PURE__ */ jsx("h2", { className: "text-2xl font-bold", children: "Our Professional Approach" }),
        /* @__PURE__ */ jsx("div", { className: "prose-js", dangerouslySetInnerHTML: { __html: p.approach } })
      ] })
    ] }),
    /* @__PURE__ */ jsx(Faqs, { items: p.faqs }),
    /* @__PURE__ */ jsx(Cta, { data: data.cta })
  ] });
}
function services({ data }) {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHero, { title: data.page.heading, intro: data.page.description, crumbs: [["Services"]] }),
    /* @__PURE__ */ jsxs("div", { className: "wrap py-16", children: [
      /* @__PURE__ */ jsx("h2", { className: "sr-only", children: "All services" }),
      data.services.length ? /* @__PURE__ */ jsx(ServiceGrid, { items: data.services }) : /* @__PURE__ */ jsx("p", { className: "text-center text-ink/70", children: "Services will appear here soon." })
    ] }),
    /* @__PURE__ */ jsx(Faqs, { items: data.page.faqs }),
    /* @__PURE__ */ jsx(Cta, { data: data.cta })
  ] });
}
function service({ data }) {
  var _a, _b, _c;
  const s = data.item;
  const list = (title, items) => (items == null ? void 0 : items.length) > 0 && /* @__PURE__ */ jsxs("section", { className: "card", children: [
    /* @__PURE__ */ jsx("h2", { className: "text-xl font-bold", children: title }),
    /* @__PURE__ */ jsx("ul", { className: "mt-4 space-y-3", children: items.map((x) => /* @__PURE__ */ jsxs("li", { className: "flex gap-3 text-sm", children: [
      /* @__PURE__ */ jsx(CheckCircle2, { size: 18, className: "shrink-0 text-forest" }),
      x
    ] }, x)) })
  ] });
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHero, { title: s.title, intro: s.shortDescription, crumbs: [["Services", "/services"], [((_a = s.seo) == null ? void 0 : _a.breadcrumbTitle) || s.title]], children: /* @__PURE__ */ jsx(SmartLink, { to: "/free-seo-audit", className: "btn-dark mt-8", children: "Get a Free SEO Audit" }) }),
    /* @__PURE__ */ jsxs("article", { className: "wrap max-w-4xl py-14", children: [
      s.image && /* @__PURE__ */ jsx(Img, { src: s.image, alt: ((_b = s.seo) == null ? void 0 : _b.imageAlt) || s.title, eager: true, className: "mb-8 w-full rounded-3xl object-cover", sizes: "(min-width:900px) 860px, 100vw" }),
      /* @__PURE__ */ jsxs("h2", { className: "text-2xl font-bold", children: [
        "What is ",
        s.title,
        "?"
      ] }),
      /* @__PURE__ */ jsx("div", { className: "prose-js", dangerouslySetInnerHTML: { __html: s.description || "" } }),
      /* @__PURE__ */ jsxs("div", { className: "mt-8 grid gap-5 md:grid-cols-2", children: [
        list("Benefits", s.benefits),
        list("Deliverables", s.deliverables)
      ] }),
      ((_c = s.process) == null ? void 0 : _c.length) > 0 && /* @__PURE__ */ jsxs("section", { className: "mt-14", children: [
        /* @__PURE__ */ jsx("h2", { className: "mb-6 text-2xl font-bold", children: "How it works" }),
        /* @__PURE__ */ jsx("ol", { className: "space-y-4", children: s.process.map((p, i) => /* @__PURE__ */ jsxs("li", { className: "card flex gap-4", children: [
          /* @__PURE__ */ jsx("span", { className: "font-display text-xl font-extrabold text-forest/80", children: String(i + 1).padStart(2, "0") }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h3", { className: "font-bold", children: p.title }),
            /* @__PURE__ */ jsx("p", { className: "text-sm text-ink/70", children: p.description })
          ] })
        ] }, p.title)) })
      ] }),
      /* @__PURE__ */ jsxs("p", { className: "mt-10 text-xs text-ink/70", children: [
        "Last updated ",
        /* @__PURE__ */ jsx("time", { dateTime: s.updatedAt, children: new Date(s.updatedAt).toISOString().slice(0, 10) })
      ] })
    ] }),
    /* @__PURE__ */ jsx(Faqs, { items: s.faqs }),
    data.related.length > 0 && /* @__PURE__ */ jsxs("section", { className: "wrap py-10", children: [
      /* @__PURE__ */ jsx("h2", { className: "mb-6 text-2xl font-bold", children: "Related services" }),
      /* @__PURE__ */ jsx(ServiceGrid, { items: data.related })
    ] }),
    /* @__PURE__ */ jsx(Cta, { data: data.cta })
  ] });
}
function projects({ data }) {
  const [cat, setCat] = useState("");
  const cats = [...new Map(data.projects.filter((p) => p.category).map((p) => [p.category.slug, p.category.name]))];
  const shown = cat ? data.projects.filter((p) => {
    var _a;
    return ((_a = p.category) == null ? void 0 : _a.slug) === cat;
  }) : data.projects;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHero, { title: data.page.heading, intro: data.page.description, crumbs: [["Projects"]] }),
    /* @__PURE__ */ jsxs("div", { className: "wrap py-14", children: [
      /* @__PURE__ */ jsx("h2", { className: "sr-only", children: "All case studies" }),
      cats.length > 0 && /* @__PURE__ */ jsx("div", { className: "mb-8 flex flex-wrap gap-2", children: [["", "All"], ...cats].map(([slug, name]) => /* @__PURE__ */ jsx("button", { onClick: () => setCat(slug), "aria-pressed": cat === slug, className: cat === slug ? "btn-dark !py-2" : "btn-light !py-2", children: name }, slug)) }),
      shown.length ? /* @__PURE__ */ jsx(ProjectGrid, { items: shown }) : /* @__PURE__ */ jsxs("div", { className: "card mx-auto max-w-xl text-center", children: [
        /* @__PURE__ */ jsx("h2", { className: "text-xl font-bold", children: "Case studies are on the way" }),
        /* @__PURE__ */ jsx("p", { className: "mt-2 text-ink/70", children: "Only real, approved work is published here." })
      ] })
    ] }),
    /* @__PURE__ */ jsx(Cta, { data: data.cta })
  ] });
}
const Block = ({ title, html }) => html ? /* @__PURE__ */ jsxs("section", { children: [
  /* @__PURE__ */ jsx("h2", { className: "text-2xl font-bold", children: title }),
  /* @__PURE__ */ jsx("div", { className: "prose-js", dangerouslySetInnerHTML: { __html: html } })
] }) : null;
const List = ({ title, items }) => (items == null ? void 0 : items.length) ? /* @__PURE__ */ jsxs("section", { children: [
  /* @__PURE__ */ jsx("h2", { className: "mb-4 text-2xl font-bold", children: title }),
  /* @__PURE__ */ jsx("ul", { className: "flex flex-wrap gap-2", children: items.map((x) => /* @__PURE__ */ jsx("li", { className: "chip !py-2 !text-sm", children: x }, x)) })
] }) : null;
function project({ data }) {
  var _a, _b, _c;
  const p = data.item;
  const labels = [...new Set([...p.beforeMetrics || [], ...p.afterMetrics || []].map((m2) => m2.label))];
  const value = (list, label) => {
    var _a2;
    return ((_a2 = list == null ? void 0 : list.find((m2) => m2.label === label)) == null ? void 0 : _a2.value) || "—";
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHero, { title: p.title, intro: p.shortDescription, crumbs: [["Projects", "/projects"], [((_a = p.seo) == null ? void 0 : _a.breadcrumbTitle) || p.title]], children: /* @__PURE__ */ jsx("dl", { className: "mt-8 flex flex-wrap gap-8", children: [["Client", p.clientName], ["Industry", p.industry], ["Service", p.serviceCategory], ["Duration", p.duration]].filter(([, v]) => v).map(([k, v]) => /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("dt", { className: "text-xs uppercase text-ink/50", children: k }),
      /* @__PURE__ */ jsx("dd", { className: "font-semibold", children: v })
    ] }, k)) }) }),
    /* @__PURE__ */ jsxs("article", { className: "wrap max-w-4xl space-y-12 py-14", children: [
      p.image && /* @__PURE__ */ jsx(Img, { src: p.image, alt: ((_b = p.seo) == null ? void 0 : _b.imageAlt) || p.title, eager: true, className: "w-full rounded-3xl", sizes: "(min-width:900px) 860px, 100vw" }),
      /* @__PURE__ */ jsx(Block, { title: "Project overview", html: p.description }),
      /* @__PURE__ */ jsx(Block, { title: "Client challenge", html: p.challenge }),
      /* @__PURE__ */ jsx(Block, { title: "SEO strategy", html: p.strategy }),
      /* @__PURE__ */ jsx(List, { title: "Work completed", items: p.workCompleted }),
      /* @__PURE__ */ jsx(Block, { title: "Results", html: p.results }),
      labels.length > 0 && /* @__PURE__ */ jsxs("section", { children: [
        /* @__PURE__ */ jsx("h2", { className: "mb-4 text-2xl font-bold", children: "Before and after" }),
        /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left text-sm", children: [
          /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { className: "bg-mint", children: ["Metric", "Before", "After"].map((h) => /* @__PURE__ */ jsx("th", { scope: "col", className: "p-3", children: h }, h)) }) }),
          /* @__PURE__ */ jsx("tbody", { children: labels.map((l) => /* @__PURE__ */ jsxs("tr", { className: "border-b border-forest/10", children: [
            /* @__PURE__ */ jsx("th", { scope: "row", className: "p-3 font-medium", children: l }),
            /* @__PURE__ */ jsx("td", { className: "p-3", children: value(p.beforeMetrics, l) }),
            /* @__PURE__ */ jsx("td", { className: "p-3 font-bold text-forest", children: value(p.afterMetrics, l) })
          ] }, l)) })
        ] }) })
      ] }),
      ((_c = p.gallery) == null ? void 0 : _c.length) > 0 && /* @__PURE__ */ jsxs("section", { children: [
        /* @__PURE__ */ jsx("h2", { className: "mb-4 text-2xl font-bold", children: "Screenshots" }),
        /* @__PURE__ */ jsx("div", { className: "grid gap-4 sm:grid-cols-2", children: p.gallery.map((g, i) => /* @__PURE__ */ jsx("a", { href: g, target: "_blank", rel: "noopener noreferrer", children: /* @__PURE__ */ jsx(Img, { src: g, alt: `${p.title} screenshot ${i + 1}`, sizes: "(min-width:640px) 430px, 100vw", className: "w-full rounded-2xl border border-forest/10" }) }, g)) })
      ] }),
      /* @__PURE__ */ jsx(List, { title: "Tools used", items: p.tools }),
      /* @__PURE__ */ jsx(Block, { title: "Final outcome", html: p.outcome }),
      p.testimonial && /* @__PURE__ */ jsxs("section", { children: [
        /* @__PURE__ */ jsx("h2", { className: "mb-4 text-2xl font-bold", children: "Client testimonial" }),
        /* @__PURE__ */ jsx("div", { className: "[&>div]:!grid-cols-1", children: /* @__PURE__ */ jsx(Testimonials, { items: [p.testimonial] }) })
      ] })
    ] }),
    /* @__PURE__ */ jsx(Cta, { data: data.cta })
  ] });
}
function blog({ data }) {
  const { page, posts, categories, filters, current, pages } = data;
  const [q, setQ] = useState(filters.q);
  const navigate = useNavigate();
  const url = (p) => {
    const s = new URLSearchParams(Object.entries({ ...filters, page: p > 1 ? p : "" }).filter(([, v]) => v));
    return `/blog${s.toString() ? `?${s}` : ""}`;
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHero, { title: page.heading, intro: page.description, crumbs: [["Blog"]], children: /* @__PURE__ */ jsxs("form", { role: "search", className: "mt-8 flex max-w-md gap-2", action: "/blog", onSubmit: (e) => {
      e.preventDefault();
      navigate(q ? `/blog?q=${encodeURIComponent(q)}` : "/blog");
    }, children: [
      /* @__PURE__ */ jsx("input", { name: "q", value: q, onChange: (e) => setQ(e.target.value), className: "input", placeholder: "Search articles", "aria-label": "Search articles" }),
      /* @__PURE__ */ jsx("button", { className: "btn-dark", children: "Search" })
    ] }) }),
    /* @__PURE__ */ jsxs("div", { className: "wrap py-14", children: [
      /* @__PURE__ */ jsx("nav", { "aria-label": "Categories", className: "mb-8 flex flex-wrap gap-2", children: [{ slug: "", name: "All" }, ...categories].map((c) => /* @__PURE__ */ jsx(Link$1, { to: c.slug ? `/blog?category=${c.slug}` : "/blog", className: filters.category === c.slug ? "btn-dark !py-2" : "btn-light !py-2", children: c.name }, c.slug)) }),
      /* @__PURE__ */ jsx("h2", { className: "sr-only", children: "Articles" }),
      posts.length ? /* @__PURE__ */ jsx(PostGrid, { items: posts }) : /* @__PURE__ */ jsx("p", { className: "card text-center text-ink/70", children: "No articles found yet." }),
      pages > 1 && /* @__PURE__ */ jsx("nav", { "aria-label": "Pagination", className: "mt-10 flex justify-center gap-2", children: Array.from({ length: pages }, (_, i) => /* @__PURE__ */ jsx(Link$1, { to: url(i + 1), "aria-current": current === i + 1 ? "page" : void 0, className: current === i + 1 ? "btn-dark !px-4 !py-2" : "btn-light !px-4 !py-2", children: i + 1 }, i)) })
    ] })
  ] });
}
function withToc(html = "") {
  const toc = [];
  const out = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, level, inner) => {
    const text = inner.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ");
    const base = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
    const id = toc.some((t) => t.id === base) ? `${base}-${toc.length}` : base;
    toc.push({ id, text, level });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });
  return { html: out, toc };
}
function ArticleView({ item, shareUrl }) {
  var _a, _b;
  const { html, toc } = withToc(item.content);
  const [copied, setCopied] = useState(false);
  const share = (base) => () => window.open(base + encodeURIComponent(shareUrl || window.location.href), "_blank", "noopener,width=600,height=500");
  return /* @__PURE__ */ jsxs("article", { className: "wrap pb-10 pt-32", children: [
    /* @__PURE__ */ jsxs("header", { className: "mx-auto max-w-3xl", children: [
      /* @__PURE__ */ jsx(Breadcrumbs, { items: [["Blog", "/blog"], [((_a = item.seo) == null ? void 0 : _a.breadcrumbTitle) || item.title]] }),
      item.category && /* @__PURE__ */ jsx("span", { className: "chip", children: item.category.name }),
      /* @__PURE__ */ jsx("h1", { className: "mt-4 text-3xl font-extrabold text-forest md:text-5xl", children: item.title }),
      /* @__PURE__ */ jsx("p", { className: "mt-4 text-lg text-ink/70", children: item.excerpt }),
      /* @__PURE__ */ jsxs("p", { className: "mt-4 text-sm text-ink/60", children: [
        "By ",
        item.authorName,
        " · Published ",
        /* @__PURE__ */ jsx("time", { dateTime: item.publishedAt, children: formatDate(item.publishedAt) }),
        " · Updated ",
        /* @__PURE__ */ jsx("time", { dateTime: item.updatedAt, children: formatDate(item.updatedAt) }),
        " · ",
        item.readingTime || 1,
        " min read"
      ] })
    ] }),
    item.image && /* @__PURE__ */ jsx(Img, { src: item.image, alt: item.imageAlt || item.title, eager: true, sizes: "(min-width:1100px) 1050px, 100vw", className: "mt-8 w-full rounded-3xl" }),
    /* @__PURE__ */ jsxs("div", { className: "mt-10 grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)]", children: [
      /* @__PURE__ */ jsxs("aside", { className: "lg:sticky lg:top-28 lg:self-start", children: [
        toc.length > 0 && /* @__PURE__ */ jsxs("nav", { "aria-label": "Table of contents", className: "card !p-5", children: [
          /* @__PURE__ */ jsx("p", { className: "mb-3 font-display font-bold", children: "On this page" }),
          /* @__PURE__ */ jsx("ul", { className: "space-y-2 text-sm", children: toc.map((t) => /* @__PURE__ */ jsx("li", { className: t.level === "3" ? "pl-4" : "", children: /* @__PURE__ */ jsx("a", { href: `#${t.id}`, className: "text-ink/70 hover:text-forest", children: t.text }) }, t.id)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "mt-4 flex gap-2", "aria-label": "Share this article", children: [
          [["linkedin", "https://www.linkedin.com/sharing/share-offsite/?url="], ["x", "https://twitter.com/intent/tweet?url="], ["facebook", "https://www.facebook.com/sharer/sharer.php?u="]].map(([n, b]) => /* @__PURE__ */ jsx("button", { onClick: share(b), "aria-label": `Share on ${n}`, className: "rounded-full bg-mint p-2.5 text-forest hover:bg-brand", children: /* @__PURE__ */ jsx(SocialIcon, { name: n }) }, n)),
          /* @__PURE__ */ jsx("button", { "aria-label": "Copy link", className: "rounded-full bg-mint p-2.5 text-forest hover:bg-brand", onClick: () => {
            var _a2;
            return (_a2 = navigator.clipboard) == null ? void 0 : _a2.writeText(shareUrl || window.location.href).then(() => setCopied(true));
          }, children: copied ? /* @__PURE__ */ jsx(Check, { size: 18 }) : /* @__PURE__ */ jsx(Link2, { size: 18 }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "max-w-3xl", children: [
        /* @__PURE__ */ jsx("div", { className: "prose-js", dangerouslySetInnerHTML: { __html: html } }),
        ((_b = item.tags) == null ? void 0 : _b.length) > 0 && /* @__PURE__ */ jsx("p", { className: "mt-8 flex flex-wrap gap-2", children: item.tags.map((t) => /* @__PURE__ */ jsxs("a", { href: `/blog?tag=${t.slug}`, className: "chip", children: [
          "#",
          t.name
        ] }, t._id)) }),
        /* @__PURE__ */ jsx(Faqs, { items: item.faqs }),
        /* @__PURE__ */ jsxs("aside", { className: "card mt-8 !bg-paper", children: [
          /* @__PURE__ */ jsx("p", { className: "text-xs uppercase text-ink/50", children: "About the author" }),
          /* @__PURE__ */ jsx("p", { className: "mt-1 font-display text-lg font-bold", children: item.authorName }),
          item.authorBio && /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-ink/70", children: item.authorBio })
        ] })
      ] })
    ] })
  ] });
}
function Article({ data }) {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(ArticleView, { item: data.item }),
    data.related.length > 0 && /* @__PURE__ */ jsxs("section", { className: "wrap py-10", children: [
      /* @__PURE__ */ jsx("h2", { className: "mb-6 text-2xl font-bold", children: "Related articles" }),
      /* @__PURE__ */ jsx(PostGrid, { items: data.related })
    ] }),
    /* @__PURE__ */ jsx(Cta, { data: data.cta })
  ] });
}
const api = axios.create({ baseURL: "/api", withCredentials: true, headers: { "X-Requested-With": "justscale" } });
const errorText = (e) => {
  var _a, _b;
  return ((_b = (_a = e.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "Network error. Please try again.";
};
function track(event, params = {}) {
  var _a;
  if (typeof window === "undefined") return;
  if (typeof window.gtag === "function") window.gtag("event", event, params);
  else (_a = window.dataLayer) == null ? void 0 : _a.push({ event, ...params });
}
function LeadForm({ type, services: services2 }) {
  const audit2 = type === "audit";
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();
  const [done, setDone] = useState("");
  const [fail, setFail] = useState("");
  const submit = async (values) => {
    setFail("");
    try {
      const { data } = await api.post(audit2 ? "/audit-requests" : "/contact", values);
      track("generate_lead", { form_type: audit2 ? "seo_audit" : "contact", service: values.service || "not_specified" });
      setDone(data.message);
      reset();
    } catch (e) {
      setFail(errorText(e));
    }
  };
  if (done) {
    return /* @__PURE__ */ jsxs("div", { className: "card text-center", role: "status", children: [
      /* @__PURE__ */ jsx(CheckCircle2, { className: "mx-auto text-forest", size: 44 }),
      /* @__PURE__ */ jsx("p", { className: "mt-4 font-semibold", children: done }),
      /* @__PURE__ */ jsx("button", { className: "btn-light mt-5", onClick: () => setDone(""), children: "Send another" })
    ] });
  }
  const field = (name, label, props = {}, rules = {}) => /* @__PURE__ */ jsxs("div", { className: props.wide ? "sm:col-span-2" : "", children: [
    /* @__PURE__ */ jsxs("label", { className: "label", htmlFor: name, children: [
      label,
      rules.required && " *"
    ] }),
    props.as === "textarea" ? /* @__PURE__ */ jsx("textarea", { id: name, rows: "4", className: "input", "aria-invalid": !!errors[name], ...register(name, rules) }) : /* @__PURE__ */ jsx("input", { id: name, type: props.type || "text", autoComplete: props.auto, placeholder: props.placeholder, className: "input", "aria-invalid": !!errors[name], ...register(name, rules) }),
    errors[name] && /* @__PURE__ */ jsx("p", { className: "err", children: errors[name].message })
  ] });
  return /* @__PURE__ */ jsxs("form", { onSubmit: handleSubmit(submit), noValidate: true, method: "post", className: "card grid gap-4 sm:grid-cols-2", children: [
    field("name", "Full name", { auto: "name" }, { required: "Enter your name", minLength: { value: 2, message: "Enter your name" } }),
    field("email", "Email address", { type: "email", auto: "email" }, { required: "Enter your email", pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email" } }),
    field("phone", "Phone number", { type: "tel", auto: "tel" }, { pattern: { value: /^[0-9+()\-\s]*$/, message: "Enter a valid phone number" } }),
    field("website", "Website URL", { placeholder: "example.com", auto: "url" }, audit2 ? { required: "Enter your website URL" } : {}),
    audit2 && field("business", "Business name", { auto: "organization" }),
    /* @__PURE__ */ jsxs("div", { className: audit2 ? "" : "sm:col-span-2", children: [
      /* @__PURE__ */ jsx("label", { className: "label", htmlFor: "service", children: "Required service" }),
      /* @__PURE__ */ jsxs("select", { id: "service", className: "input", ...register("service"), children: [
        /* @__PURE__ */ jsx("option", { value: "", children: "Not sure yet" }),
        services2.map((s) => /* @__PURE__ */ jsx("option", { value: s.title, children: s.title }, s.slug))
      ] })
    ] }),
    field("message", "Message", { as: "textarea", wide: true }, audit2 ? {} : { required: "Enter a message", minLength: { value: 5, message: "Tell us a little more" } }),
    /* @__PURE__ */ jsx("input", { type: "text", tabIndex: "-1", autoComplete: "off", "aria-hidden": "true", className: "absolute -left-[9999px]", ...register("company_url_hp") }),
    fail && /* @__PURE__ */ jsx("p", { className: "err sm:col-span-2", role: "alert", children: fail }),
    /* @__PURE__ */ jsxs("button", { className: "btn-dark sm:col-span-2", disabled: isSubmitting, children: [
      isSubmitting && /* @__PURE__ */ jsx(Loader2, { size: 16, className: "animate-spin" }),
      audit2 ? "Get My Free Audit" : "Send Message"
    ] }),
    /* @__PURE__ */ jsxs("p", { className: "text-xs text-ink/70 sm:col-span-2", children: [
      "We use these details only to reply to your request. See our ",
      /* @__PURE__ */ jsx("a", { className: "underline", href: "/privacy-policy", children: "Privacy Policy" }),
      "."
    ] })
  ] });
}
function contact({ data, global }) {
  const s = global.settings;
  const info = [[Mail, s.email, `mailto:${s.email}`], [Phone, s.phone, telUrl(s.phone)], [MapPin, s.address], [Clock, s.businessHours]].filter(([, v]) => v);
  const socials = Object.entries(s.social || {}).filter(([, u]) => /^https?:\/\//.test(u || ""));
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHero, { title: data.page.heading, intro: data.page.description, crumbs: [["Contact Us"]] }),
    /* @__PURE__ */ jsxs("div", { className: "wrap grid gap-8 py-14 lg:grid-cols-[1fr_1.6fr]", children: [
      /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "card", children: [
          /* @__PURE__ */ jsx("h2", { className: "text-xl font-bold", children: s.siteName }),
          /* @__PURE__ */ jsx("p", { className: "text-sm text-ink/70", children: s.tagline }),
          /* @__PURE__ */ jsx("ul", { className: "mt-5 space-y-3 text-sm", children: info.map(([I, v, href]) => /* @__PURE__ */ jsxs("li", { className: "flex gap-3", children: [
            /* @__PURE__ */ jsx(I, { size: 18, className: "shrink-0 text-forest" }),
            href ? /* @__PURE__ */ jsx("a", { href, className: "hover:underline", children: v }) : v
          ] }, v)) }),
          !info.length && /* @__PURE__ */ jsx("p", { className: "mt-4 text-sm text-ink/70", children: "Use the form and we will reply by email." }),
          s.whatsapp && /* @__PURE__ */ jsxs("a", { href: whatsappUrl(s.whatsapp), target: "_blank", rel: "noopener noreferrer", className: "btn-dark mt-6 w-full", children: [
            /* @__PURE__ */ jsx(MessageCircle, { size: 16 }),
            "Chat on WhatsApp"
          ] })
        ] }),
        socials.length > 0 && /* @__PURE__ */ jsxs("div", { className: "card", children: [
          /* @__PURE__ */ jsx("h2", { className: "font-bold", children: "Follow us" }),
          /* @__PURE__ */ jsx("ul", { className: "mt-3 space-y-2", children: socials.map(([n, u]) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("a", { href: u, target: "_blank", rel: "noopener noreferrer", className: "flex items-center gap-2 text-sm capitalize hover:underline", children: [
            /* @__PURE__ */ jsx(SocialIcon, { name: n }),
            n
          ] }) }, n)) })
        ] })
      ] }),
      /* @__PURE__ */ jsx(LeadForm, { type: "contact", services: global.services })
    ] }),
    /* @__PURE__ */ jsx(Faqs, { items: data.page.faqs })
  ] });
}
function audit({ data, global }) {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHero, { title: data.page.heading, intro: data.page.description, crumbs: [["Free SEO Audit"]] }),
    /* @__PURE__ */ jsxs("div", { className: "wrap grid gap-8 py-14 lg:grid-cols-[1fr_1.6fr]", children: [
      /* @__PURE__ */ jsxs("div", { className: "card self-start !bg-forest text-white", children: [
        /* @__PURE__ */ jsx("h2", { className: "text-xl font-bold", children: "What you get" }),
        /* @__PURE__ */ jsx("ul", { className: "mt-5 space-y-4", children: (data.page.points || []).map((p) => /* @__PURE__ */ jsxs("li", { className: "flex gap-3 text-sm", children: [
          /* @__PURE__ */ jsx(CheckCircle2, { size: 18, className: "shrink-0 text-brand" }),
          p
        ] }, p)) })
      ] }),
      /* @__PURE__ */ jsx(LeadForm, { type: "audit", services: global.services })
    ] }),
    /* @__PURE__ */ jsx(Faqs, { items: data.page.faqs })
  ] });
}
function legal({ data }) {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHero, { title: data.page.heading, crumbs: [[data.page.heading]], children: /* @__PURE__ */ jsxs("p", { className: "mt-3 text-sm text-ink/70", children: [
      "Last updated ",
      formatDate(data.updatedAt)
    ] }) }),
    /* @__PURE__ */ jsx("div", { className: "prose-js wrap max-w-3xl py-10", dangerouslySetInnerHTML: { __html: data.page.content || "" } })
  ] });
}
function notfound() {
  return /* @__PURE__ */ jsx("section", { className: "grid min-h-screen place-items-center bg-gradient-to-b from-mint to-white px-5 text-center", children: /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsx("p", { className: "font-display text-8xl font-extrabold text-forest", children: "404" }),
    /* @__PURE__ */ jsx("h1", { className: "mt-2 text-2xl font-bold", children: "This page didn’t rank." }),
    /* @__PURE__ */ jsx("p", { className: "mt-3 text-ink/70", children: "The page you are looking for does not exist or has moved." }),
    /* @__PURE__ */ jsxs("div", { className: "mt-8 flex justify-center gap-3", children: [
      /* @__PURE__ */ jsx(Link$1, { to: "/", className: "btn-dark", children: "Back home" }),
      /* @__PURE__ */ jsx(Link$1, { to: "/services", className: "btn-light", children: "Our services" })
    ] })
  ] }) });
}
const Pages = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  about: About,
  article: Article,
  audit,
  blog,
  contact,
  home: Home,
  legal,
  notfound,
  project,
  projects,
  service,
  services
}, Symbol.toStringTag, { value: "Module" }));
function applyHead(head) {
  if (!head) return;
  document.head.querySelectorAll("[data-seo]").forEach((el) => el.remove());
  const add = (tag, attrs, text) => {
    const el = document.createElement(tag);
    el.setAttribute("data-seo", "");
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    if (text) el.textContent = text;
    document.head.appendChild(el);
  };
  document.title = head.title;
  head.meta.forEach((m2) => add("meta", m2));
  head.links.forEach((l) => add("link", l));
  if (head.jsonld) add("script", { type: "application/ld+json" }, JSON.stringify(head.jsonld));
  document.documentElement.lang = head.lang;
}
const clean = (p) => p.length > 1 ? p.replace(/\/+$/, "") : p;
function PublicSite({ initial }) {
  const { pathname, search, hash } = useLocation();
  const key = clean(pathname) + search;
  const [global, setGlobal] = useState(initial == null ? void 0 : initial.global);
  const [view, setView] = useState(initial ? { key: clean(initial.url.split("?")[0]) + (initial.url.includes("?") ? initial.url.slice(initial.url.indexOf("?")) : ""), ...initial.page } : null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const first = useRef(true);
  useEffect(() => {
    const wasFirst = first.current;
    first.current = false;
    if ((view == null ? void 0 : view.key) === key) {
      if (!wasFirst) window.scrollTo(0, 0);
      return void 0;
    }
    let live = true;
    setError("");
    const params = { ...Object.fromEntries(new URLSearchParams(search)), path: clean(pathname) };
    Promise.all([api.get("/public/page", { params }), global ? null : api.get("/public/global")]).then(([page, g]) => {
      if (!live) return;
      if (g) setGlobal(g.data);
      setView({ key, ...page.data });
      applyHead(page.data.head);
      if (!hash) window.scrollTo({ top: 0, behavior: "instant" });
    }).catch((e) => live && setError(errorText(e)));
    return () => {
      live = false;
    };
  }, [key, retry]);
  if (!global || !view) {
    return /* @__PURE__ */ jsx("div", { className: "p-10 text-center", children: error ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("p", { children: error }),
      /* @__PURE__ */ jsx("button", { className: "btn-light mt-4", onClick: () => setRetry(retry + 1), children: "Retry" })
    ] }) : /* @__PURE__ */ jsx("p", { role: "status", children: "Loading…" }) });
  }
  const Page = Pages[view.route] || notfound;
  return /* @__PURE__ */ jsxs(PublicLayout, { global, children: [
    view.key !== key && !error && /* @__PURE__ */ jsx("div", { className: "fixed inset-x-0 top-0 z-[60] h-1 animate-pulse bg-forest", role: "progressbar", "aria-label": "Loading page" }),
    error && /* @__PURE__ */ jsxs("div", { role: "alert", className: "fixed inset-x-0 bottom-0 z-[60] bg-red-700 p-3 text-center text-sm text-white", children: [
      error,
      " ",
      /* @__PURE__ */ jsx("button", { className: "underline", onClick: () => setRetry(retry + 1), children: "Retry" })
    ] }),
    /* @__PURE__ */ jsx(Page, { data: view.data, global }, view.key)
  ] });
}
const Admin = lazy(() => import("./assets/AdminApp-Cj35fUNp.js"));
function App({ initial }) {
  const { pathname } = useLocation();
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return /* @__PURE__ */ jsx(Suspense, { fallback: /* @__PURE__ */ jsx("p", { className: "p-10 text-sm", children: "Loading dashboard…" }), children: /* @__PURE__ */ jsx(Admin, {}) });
  }
  return /* @__PURE__ */ jsx(PublicSite, { initial });
}
const render = (url, state) => renderToString(/* @__PURE__ */ jsx(StaticRouter, { location: url, children: /* @__PURE__ */ jsx(App, { initial: state }) }));
export {
  ArticleView as A,
  Icon as I,
  api as a,
  ICONS as b,
  errorText as e,
  formatDate as f,
  render
};
