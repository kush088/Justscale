import { jsxs, jsx, Fragment } from "react/jsx-runtime";
import { useState, useCallback, useEffect, useContext, createContext } from "react";
import { useLocation, useNavigate, Link, NavLink, useSearchParams, useParams, Routes, Route, Navigate } from "react-router-dom";
import { a as api, e as errorText, I as Icon, b as ICONS, A as ArticleView, f as formatDate } from "../entry-server.js";
import { Inbox, X, LayoutDashboard, Briefcase, FolderKanban, Folder, Newspaper, Tags, Hash, Quote, SearchCheck, CornerDownRight, ClipboardList, Mail, Image, PenSquare, Menu, PanelBottom, Share2, Settings, Activity, UserCircle, LogOut, PanelLeft, Bell, Upload, Copy, Trash2, Plus, ArrowUp, ArrowDown, Pencil, Eye, ExternalLink, Download } from "lucide-react";
import { useForm, Controller } from "react-hook-form";
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Bar, LineChart, Line } from "recharts";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExt from "@tiptap/extension-link";
import Image$1 from "@tiptap/extension-image";
import Table$1 from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import "react-dom/server";
import "framer-motion";
import "axios";
const Ctx = createContext(null);
const useUI = () => useContext(Ctx);
function UIProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [ask, setAsk] = useState(null);
  const toast = useCallback((text, type = "success") => {
    const id = Math.random();
    setToasts((t2) => [...t2, { id, text, type }]);
    setTimeout(() => setToasts((t2) => t2.filter((x) => x.id !== id)), 4500);
  }, []);
  const confirm = useCallback((message) => new Promise((resolve) => setAsk({ message, resolve })), []);
  const close = (v) => {
    ask.resolve(v);
    setAsk(null);
  };
  return /* @__PURE__ */ jsxs(Ctx.Provider, { value: { toast, confirm }, children: [
    children,
    /* @__PURE__ */ jsx("div", { className: "fixed bottom-4 right-4 z-[100] space-y-2", "aria-live": "polite", children: toasts.map((t2) => /* @__PURE__ */ jsx("div", { className: `max-w-sm rounded-xl px-4 py-3 text-sm text-white shadow-soft ${t2.type === "error" ? "bg-red-700" : "bg-forest"}`, children: t2.text }, t2.id)) }),
    ask && /* @__PURE__ */ jsxs(Modal, { title: "Please confirm", onClose: () => close(false), children: [
      /* @__PURE__ */ jsx("p", { className: "text-sm", children: ask.message }),
      /* @__PURE__ */ jsxs("div", { className: "mt-6 flex justify-end gap-2", children: [
        /* @__PURE__ */ jsx("button", { className: "abtn-light", onClick: () => close(false), children: "Cancel" }),
        /* @__PURE__ */ jsx("button", { className: "abtn bg-red-700 text-white", autoFocus: true, onClick: () => close(true), children: "Confirm" })
      ] })
    ] })
  ] });
}
function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const key = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  return /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-[90] grid place-items-center bg-ink/40 p-4", onMouseDown: (e) => e.target === e.currentTarget && onClose(), children: /* @__PURE__ */ jsxs("div", { role: "dialog", "aria-modal": "true", "aria-label": title, className: `max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white p-6 ${wide ? "max-w-4xl" : "max-w-lg"}`, children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-center justify-between", children: [
      /* @__PURE__ */ jsx("h2", { className: "text-lg font-bold", children: title }),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: onClose, "aria-label": "Close", children: /* @__PURE__ */ jsx(X, { size: 20 }) })
    ] }),
    children
  ] }) });
}
const Skeleton = ({ rows = 5 }) => /* @__PURE__ */ jsx("div", { className: "animate-pulse space-y-3", "aria-label": "Loading", children: Array.from({ length: rows }, (_, i) => /* @__PURE__ */ jsx("div", { className: "h-12 rounded-xl bg-mint/70" }, i)) });
const Empty = ({ text, children }) => /* @__PURE__ */ jsxs("div", { className: "acard py-14 text-center text-ink/60", children: [
  /* @__PURE__ */ jsx(Inbox, { className: "mx-auto mb-3" }),
  /* @__PURE__ */ jsx("p", { children: text }),
  children
] });
const Pager = ({ page, pages, onPage }) => pages > 1 ? /* @__PURE__ */ jsxs("div", { className: "mt-4 flex items-center justify-end gap-3 text-sm", children: [
  /* @__PURE__ */ jsx("button", { className: "abtn-light", disabled: page <= 1, onClick: () => onPage(page - 1), children: "Previous" }),
  /* @__PURE__ */ jsxs("span", { children: [
    "Page ",
    page,
    " of ",
    pages
  ] }),
  /* @__PURE__ */ jsx("button", { className: "abtn-light", disabled: page >= pages, onClick: () => onPage(page + 1), children: "Next" })
] }) : null;
const Title = ({ text, children }) => /* @__PURE__ */ jsxs("div", { className: "mb-5 flex flex-wrap items-center justify-between gap-3", children: [
  /* @__PURE__ */ jsx("h1", { className: "text-2xl font-extrabold", children: text }),
  /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children })
] });
const Status = ({ value }) => /* @__PURE__ */ jsx("span", { className: `rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${value === "published" ? "bg-mint text-forest" : value === "scheduled" ? "bg-sky-100 text-sky-800" : value === "unpublished" ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-700"}`, children: value });
function useLoad(fn, deps) {
  const [state, set2] = useState({ data: null, error: "", loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    set2((s) => ({ ...s, loading: true, error: "" }));
    fn().then((r) => live && set2({ data: r.data, error: "", loading: false })).catch((e) => {
      var _a, _b;
      return live && set2({ data: null, error: ((_b = (_a = e.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "Could not load data", loading: false });
    });
    return () => {
      live = false;
    };
  }, [...deps, tick]);
  return { ...state, reload: () => setTick((t2) => t2 + 1) };
}
const LoadError = ({ error, reload }) => /* @__PURE__ */ jsxs("div", { className: "acard text-center text-red-700", children: [
  /* @__PURE__ */ jsx("p", { children: error }),
  /* @__PURE__ */ jsx("button", { className: "abtn-light mt-3", onClick: reload, children: "Try again" })
] });
const NAV = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["services", "Services", Briefcase],
  ["projects", "Projects", FolderKanban],
  ["project-categories", "Project Categories", Folder],
  ["blog", "Blog Posts", Newspaper],
  ["categories", "Blog Categories", Tags],
  ["tags", "Tags", Hash],
  ["testimonials", "Testimonials", Quote],
  ["seo", "SEO Settings", SearchCheck, true],
  ["redirects", "Redirects", CornerDownRight, true],
  ["audits", "SEO Audit Requests", ClipboardList, true],
  ["inquiries", "Contact Inquiries", Mail, true],
  ["media", "Media Library", Image],
  ["content", "Website Content", PenSquare],
  ["navigation", "Navigation Menu", Menu, true],
  ["footer", "Footer Settings", PanelBottom, true],
  ["social", "Social Links", Share2, true],
  ["settings", "General Settings", Settings, true],
  ["analytics", "Analytics", Activity, true],
  ["profile", "Admin Profile", UserCircle]
];
function Layout({ admin, onLogout, notes, children }) {
  var _a;
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState("");
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const boss = admin.role === "superadmin";
  useEffect(() => {
    setMobile(false);
    setMenu("");
    setQ("");
  }, [pathname]);
  useEffect(() => {
    if (q.length < 2) {
      setResults([]);
      return void 0;
    }
    const t2 = setTimeout(() => api.get("/dashboard/search", { params: { q } }).then((r) => setResults(r.data.items)).catch(() => {
    }), 250);
    return () => clearTimeout(t2);
  }, [q]);
  return /* @__PURE__ */ jsxs("div", { className: "flex min-h-screen bg-paper text-sm", children: [
    mobile && /* @__PURE__ */ jsx("button", { "aria-label": "Close menu", className: "fixed inset-0 z-30 bg-ink/40 lg:hidden", onClick: () => setMobile(false) }),
    /* @__PURE__ */ jsxs("aside", { className: `fixed inset-y-0 left-0 z-40 flex flex-col border-r border-forest/10 bg-white transition-all lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${mobile ? "translate-x-0" : "-translate-x-full"} ${collapsed ? "w-16" : "w-60"}`, children: [
      /* @__PURE__ */ jsxs(Link, { to: "/admin/dashboard", className: "flex h-16 items-center gap-2 px-4 font-display font-extrabold text-forest", children: [
        /* @__PURE__ */ jsx("img", { src: "/favicon.svg", alt: "", width: "30" }),
        !collapsed && "JustScale"
      ] }),
      /* @__PURE__ */ jsxs("nav", { "aria-label": "Admin", className: "flex-1 space-y-0.5 overflow-y-auto px-2 pb-4", children: [
        NAV.filter((n) => boss || !n[3]).map(([to, label, I]) => /* @__PURE__ */ jsxs(NavLink, { to: `/admin/${to}`, title: label, className: ({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 ${isActive ? "bg-forest font-semibold text-white" : "hover:bg-mint"}`, children: [
          /* @__PURE__ */ jsx(I, { size: 17, className: "shrink-0" }),
          collapsed ? /* @__PURE__ */ jsx("span", { className: "sr-only", children: label }) : label
        ] }, to)),
        /* @__PURE__ */ jsxs("button", { onClick: onLogout, className: "flex w-full items-center gap-3 rounded-lg px-3 py-2 hover:bg-mint", title: "Logout", children: [
          /* @__PURE__ */ jsx(LogOut, { size: 17 }),
          !collapsed && "Logout"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsxs("header", { className: "sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-forest/10 bg-white px-4", children: [
        /* @__PURE__ */ jsx("button", { "aria-label": "Toggle sidebar", onClick: () => {
          if (window.innerWidth < 1024) {
            setCollapsed(false);
            setMobile(true);
          } else setCollapsed(!collapsed);
        }, children: /* @__PURE__ */ jsx(PanelLeft, { size: 20 }) }),
        /* @__PURE__ */ jsxs("div", { className: "relative max-w-md flex-1", children: [
          /* @__PURE__ */ jsx("input", { className: "input !py-2", placeholder: "Search content and leads", "aria-label": "Global search", value: q, onChange: (e) => setQ(e.target.value) }),
          q.length >= 2 && /* @__PURE__ */ jsx("ul", { className: "absolute inset-x-0 top-11 max-h-80 overflow-y-auto rounded-xl border bg-white p-1 shadow-soft", children: results.length ? results.map((r) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("button", { className: "flex w-full justify-between rounded-lg px-3 py-2 text-left hover:bg-mint", onClick: () => {
            setQ("");
            navigate(r.to);
          }, children: [
            /* @__PURE__ */ jsx("span", { className: "truncate", children: r.label }),
            /* @__PURE__ */ jsx("span", { className: "text-xs text-ink/50", children: r.type })
          ] }) }, r.to)) : /* @__PURE__ */ jsx("li", { className: "px-3 py-2 text-ink/50", children: "No matches" }) })
        ] }),
        /* @__PURE__ */ jsx("a", { href: "/", target: "_blank", rel: "noopener noreferrer", className: "ml-auto hidden text-forest underline sm:block", children: "View site" }),
        boss && /* @__PURE__ */ jsxs("div", { className: "relative ml-auto sm:ml-0", children: [
          /* @__PURE__ */ jsxs("button", { "aria-label": `Notifications: ${notes.unread} unread`, className: "relative p-1", onClick: () => setMenu(menu === "bell" ? "" : "bell"), children: [
            /* @__PURE__ */ jsx(Bell, { size: 20 }),
            notes.unread > 0 && /* @__PURE__ */ jsx("span", { className: "absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white", children: notes.unread })
          ] }),
          menu === "bell" && /* @__PURE__ */ jsx("ul", { className: "absolute right-0 top-10 w-64 rounded-xl border bg-white p-1 shadow-soft", children: notes.items.length ? notes.items.map((n) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Link, { className: "block rounded-lg px-3 py-2 hover:bg-mint", to: `/admin/${n.type === "audit" ? "audits" : "inquiries"}?open=${n._id}`, children: [
            n.type === "audit" ? "Audit request" : "Inquiry",
            " from ",
            /* @__PURE__ */ jsx("b", { children: n.name })
          ] }) }, n._id)) : /* @__PURE__ */ jsx("li", { className: "px-3 py-3 text-ink/50", children: "No unread leads" }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: `relative ${boss ? "" : "ml-auto"}`, children: [
          /* @__PURE__ */ jsxs("button", { className: "flex items-center gap-2", onClick: () => setMenu(menu === "me" ? "" : "me"), "aria-expanded": menu === "me", children: [
            /* @__PURE__ */ jsx("span", { className: "grid h-8 w-8 place-items-center rounded-full bg-brand font-bold text-forest", children: (_a = admin.name[0]) == null ? void 0 : _a.toUpperCase() }),
            /* @__PURE__ */ jsx("span", { className: "hidden md:block", children: admin.name })
          ] }),
          menu === "me" && /* @__PURE__ */ jsxs("div", { className: "absolute right-0 top-10 w-44 rounded-xl border bg-white p-1 shadow-soft", children: [
            /* @__PURE__ */ jsx(Link, { to: "/admin/profile", className: "block rounded-lg px-3 py-2 hover:bg-mint", children: "Profile" }),
            /* @__PURE__ */ jsx("button", { className: "w-full rounded-lg px-3 py-2 text-left hover:bg-mint", onClick: onLogout, children: "Logout" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "mx-auto max-w-6xl p-4 md:p-6", children })
    ] })
  ] });
}
function Shell({ title, children }) {
  return /* @__PURE__ */ jsx("main", { className: "grid min-h-screen place-items-center bg-gradient-to-br from-mint to-white p-4", children: /* @__PURE__ */ jsxs("div", { className: "card w-full max-w-sm", children: [
    /* @__PURE__ */ jsxs("p", { className: "flex items-center gap-2 font-display font-extrabold text-forest", children: [
      /* @__PURE__ */ jsx("img", { src: "/favicon.svg", alt: "", width: "28" }),
      "JustScale"
    ] }),
    /* @__PURE__ */ jsx("h1", { className: "mb-5 mt-4 text-2xl font-extrabold", children: title }),
    children
  ] }) });
}
function AuthForm({ fields, button, onSubmit }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const [msg, setMsg] = useState({});
  return /* @__PURE__ */ jsxs("form", { noValidate: true, method: "post", className: "space-y-4", onSubmit: handleSubmit(async (v) => {
    setMsg({});
    try {
      const text = await onSubmit(v);
      if (text) setMsg({ ok: text });
    } catch (e) {
      setMsg({ error: errorText(e) });
    }
  }), children: [
    fields.map(([name, label, type]) => /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("label", { className: "label", htmlFor: name, children: label }),
      /* @__PURE__ */ jsx("input", { id: name, type, className: "input", autoComplete: name === "email" ? "username" : name === "password" ? "current-password" : void 0, ...register(name, { required: `${label} is required` }) }),
      errors[name] && /* @__PURE__ */ jsx("p", { className: "err", children: errors[name].message })
    ] }, name)),
    msg.error && /* @__PURE__ */ jsx("p", { className: "err", role: "alert", children: msg.error }),
    msg.ok && /* @__PURE__ */ jsx("p", { className: "text-sm text-forest", role: "status", children: msg.ok }),
    /* @__PURE__ */ jsx("button", { className: "btn-dark w-full", disabled: isSubmitting, children: isSubmitting ? "Please wait…" : button })
  ] });
}
function Login({ setAdmin }) {
  const navigate = useNavigate();
  return /* @__PURE__ */ jsxs(Shell, { title: "Admin sign in", children: [
    /* @__PURE__ */ jsx(AuthForm, { button: "Sign in", fields: [["email", "Email", "email"], ["password", "Password", "password"]], onSubmit: async (v) => {
      setAdmin((await api.post("/auth/login", v)).data.admin);
      navigate("/admin/dashboard", { replace: true });
    } }),
    /* @__PURE__ */ jsx(Link, { to: "/admin/forgot-password", className: "mt-4 block text-center text-sm underline", children: "Forgot password?" })
  ] });
}
const Forgot = () => /* @__PURE__ */ jsxs(Shell, { title: "Reset password", children: [
  /* @__PURE__ */ jsx(AuthForm, { button: "Send reset link", fields: [["email", "Email", "email"]], onSubmit: async (v) => (await api.post("/auth/forgot-password", v)).data.message }),
  /* @__PURE__ */ jsx(Link, { to: "/admin/login", className: "mt-4 block text-center text-sm underline", children: "Back to sign in" })
] });
function Reset() {
  const [params] = useSearchParams();
  return /* @__PURE__ */ jsxs(Shell, { title: "Choose a new password", children: [
    /* @__PURE__ */ jsx(AuthForm, { button: "Update password", fields: [["password", "New password", "password"]], onSubmit: async (v) => (await api.post("/auth/reset-password", { ...v, token: params.get("token") })).data.message }),
    /* @__PURE__ */ jsx(Link, { to: "/admin/login", className: "mt-4 block text-center text-sm underline", children: "Back to sign in" })
  ] });
}
function Dashboard() {
  const { data, error, reload } = useLoad(() => api.get("/dashboard"), []);
  if (error) return /* @__PURE__ */ jsx(LoadError, { error, reload });
  if (!data) return /* @__PURE__ */ jsx(Skeleton, {});
  const cards = [["Total services", data.services, "services"], ["Total projects", data.projects, "projects"], ["Published posts", data.published, "blog"], ["Draft posts", data.drafts, "blog"], ["Total inquiries", data.inquiries, "inquiries"], ["SEO audit requests", data.audits, "audits"], ["Unread messages", data.unread, data.unreadAudit > data.unreadContact ? "audits" : "inquiries"]];
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Title, { text: "Dashboard" }),
    /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-3 lg:grid-cols-4", children: cards.map(([label, n, to]) => /* @__PURE__ */ jsxs(Link, { to: `/admin/${to}`, className: "acard hover:border-brand", children: [
      /* @__PURE__ */ jsx("p", { className: "text-sm text-ink/60", children: label }),
      /* @__PURE__ */ jsx("p", { className: "mt-1 font-display text-3xl font-extrabold text-forest", children: n })
    ] }, label)) }),
    /* @__PURE__ */ jsx("div", { className: "mt-5 grid gap-5 lg:grid-cols-2", children: [["Leads in the last 6 months", data.leadsByMonth, "month", [["inquiries", "#173D2B"], ["audits", "#6fcf6a"]]], ["Leads by status", data.leadsByStatus, "status", [["count", "#173D2B"]]]].map(([title, rows, x, bars]) => /* @__PURE__ */ jsxs("section", { className: "acard", children: [
      /* @__PURE__ */ jsx("h2", { className: "mb-3 font-bold", children: title }),
      rows.length ? /* @__PURE__ */ jsx("div", { className: "h-64", children: /* @__PURE__ */ jsx(ResponsiveContainer, { children: /* @__PURE__ */ jsxs(BarChart, { data: rows, children: [
        /* @__PURE__ */ jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "#E8F7E5" }),
        /* @__PURE__ */ jsx(XAxis, { dataKey: x, fontSize: 11 }),
        /* @__PURE__ */ jsx(YAxis, { allowDecimals: false, fontSize: 11, width: 28 }),
        /* @__PURE__ */ jsx(Tooltip, {}),
        bars.length > 1 && /* @__PURE__ */ jsx(Legend, {}),
        bars.map(([k, fill]) => /* @__PURE__ */ jsx(Bar, { dataKey: k, fill, radius: [5, 5, 0, 0] }, k))
      ] }) }) }) : /* @__PURE__ */ jsx("p", { className: "py-10 text-center text-sm text-ink/50", children: "No leads yet." })
    ] }, title)) }),
    /* @__PURE__ */ jsxs("section", { className: "acard mt-5", children: [
      /* @__PURE__ */ jsx("h2", { className: "mb-3 font-bold", children: "Recent activity" }),
      data.activity.length ? /* @__PURE__ */ jsx("ul", { className: "space-y-2 text-sm", children: data.activity.map((a) => /* @__PURE__ */ jsxs("li", { className: "flex justify-between gap-3 border-b border-forest/5 pb-2", children: [
        /* @__PURE__ */ jsxs("span", { children: [
          /* @__PURE__ */ jsx("b", { children: a.adminName }),
          " ",
          a.action,
          " ",
          a.entity,
          " “",
          a.label,
          "”"
        ] }),
        /* @__PURE__ */ jsx("time", { className: "shrink-0 text-xs text-ink/50", children: new Date(a.createdAt).toLocaleString() })
      ] }, a._id)) }) : /* @__PURE__ */ jsx("p", { className: "text-sm text-ink/50", children: "Changes you make will appear here." })
    ] })
  ] });
}
const t = (name, label, extra = {}) => ({ name, label, ...extra });
const status = (options = ["draft", "published", "unpublished"]) => t("status", "Publication status", { type: "select", options, half: true });
const faqs = t("faqs", "FAQs", { type: "repeater", columns: [["question", "Question"], ["answer", "Answer", "textarea"]] });
const metrics = (name, label) => t(name, label, { type: "repeater", columns: [["label", "Metric (use the same names before and after)"], ["value", "Value"]] });
const named = [t("name", "Name", { required: true, half: true }), t("slug", "Slug", { half: true, help: "Generated from the name if empty." })];
const RESOURCES = {
  services: {
    title: "Services",
    one: "service",
    path: "/services/",
    seo: true,
    reorder: true,
    columns: [["title", "Title"], ["slug", "URL"], ["status", "Status"], ["featured", "Featured"]],
    defaults: { status: "draft", icon: "Search" },
    fields: [
      t("title", "Service title", { required: true, half: true }),
      t("slug", "URL slug", { half: true }),
      t("shortDescription", "Short description", { type: "textarea", required: true }),
      t("description", "Full description", { type: "richtext" }),
      t("image", "Featured image", { type: "image", half: true }),
      t("icon", "Icon", { type: "icon", half: true }),
      t("benefits", "Benefits", { type: "list", half: true }),
      t("deliverables", "Deliverables", { type: "list", half: true }),
      t("process", "Process", { type: "repeater", columns: [["title", "Step"], ["description", "Description", "textarea"]] }),
      faqs,
      status(),
      t("featured", "Featured", { type: "checkbox", hint: "Show on homepage (if any are featured, only those show)", half: true })
    ]
  },
  projects: {
    title: "Projects",
    one: "project",
    path: "/projects/",
    seo: true,
    reorder: true,
    columns: [["title", "Project"], ["industry", "Industry"], ["status", "Status"], ["featured", "Featured"]],
    defaults: { status: "draft" },
    note: "Publish real, client-approved results only.",
    fields: [
      t("title", "Project name", { required: true, half: true }),
      t("slug", "URL slug", { half: true }),
      t("clientName", "Client name (optional)", { half: true }),
      t("industry", "Industry", { half: true }),
      t("serviceCategory", "Service category", { half: true }),
      t("category", "Project category", { type: "ref", resource: "project-categories", half: true }),
      t("duration", "Project duration", { half: true }),
      t("shortDescription", "Short description", { type: "textarea", required: true }),
      t("image", "Featured image", { type: "image" }),
      t("gallery", "Image gallery / screenshots", { type: "images" }),
      t("description", "Project overview", { type: "richtext" }),
      t("challenge", "Client challenge", { type: "richtext" }),
      t("strategy", "Strategy implemented", { type: "richtext" }),
      t("workCompleted", "Work completed", { type: "list", half: true }),
      t("tools", "Tools used", { type: "list", half: true }),
      metrics("beforeMetrics", "Before metrics"),
      metrics("afterMetrics", "After metrics"),
      t("results", "Results", { type: "richtext" }),
      t("outcome", "Final outcome", { type: "richtext" }),
      t("testimonial", "Client testimonial", { type: "ref", resource: "testimonials" }),
      status(),
      t("featured", "Featured", { type: "checkbox", hint: "Feature on homepage", half: true })
    ]
  },
  blog: {
    title: "Blog Posts",
    one: "post",
    path: "/blog/",
    seo: true,
    preview: true,
    minWords: 600,
    columns: [["title", "Title"], ["category", "Category"], ["status", "Status"], ["publishedAt", "Date"]],
    defaults: { status: "draft", authorName: "JustScale" },
    fields: [
      t("title", "Article title", { required: true, half: true }),
      t("slug", "Slug", { half: true }),
      t("excerpt", "Excerpt", { type: "textarea", required: true }),
      t("content", "Content", { type: "richtext" }),
      faqs,
      t("image", "Featured image", { type: "image", half: true }),
      t("imageAlt", "Image alt text", { half: true }),
      t("authorName", "Author", { half: true }),
      t("authorBio", "Author bio", { half: true }),
      t("category", "Category", { type: "ref", resource: "categories", half: true }),
      t("tags", "Tags", { type: "refs", resource: "tags" }),
      status(["draft", "published", "scheduled", "unpublished"]),
      t("publishedAt", "Publication date", { type: "datetime", half: true, help: "Set a future date with status “scheduled”." }),
      t("featured", "Featured", { type: "checkbox", hint: "Mark as featured" })
    ]
  },
  categories: { title: "Blog Categories", one: "category", columns: [["name", "Name"], ["slug", "Slug"]], defaults: {}, fields: [...named, t("description", "Description", { type: "textarea" })] },
  tags: { title: "Tags", one: "tag", columns: [["name", "Name"], ["slug", "Slug"]], defaults: {}, fields: named },
  "project-categories": { title: "Project Categories", one: "category", columns: [["name", "Name"], ["slug", "Slug"]], defaults: {}, fields: named },
  testimonials: {
    title: "Testimonials",
    one: "testimonial",
    columns: [["clientName", "Client"], ["company", "Company"], ["status", "Status"]],
    defaults: { status: "draft" },
    note: "Only add genuine testimonials you have permission to publish.",
    fields: [t("clientName", "Client name", { required: true, half: true }), t("company", "Company name", { half: true }), t("designation", "Designation", { half: true }), t("rating", "Rating (1–5)", { type: "number", min: 1, max: 5, half: true }), t("image", "Client image", { type: "image" }), t("text", "Testimonial", { type: "textarea", required: true }), status()]
  },
  redirects: { title: "Redirects", one: "redirect", columns: [["from", "Old path"], ["to", "New destination"]], defaults: {}, note: "Permanent (301) redirects. They are added automatically when a published URL changes.", fields: [t("from", "Old path", { required: true }), t("to", "New path or URL", { required: true })] }
};
function MediaLibrary({ onSelect }) {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const { toast, confirm } = useUI();
  const { data, loading, error, reload } = useLoad(() => api.get("/media", { params: { page, q } }), [page, q]);
  const upload = async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    if (!files.length) return;
    const form = new FormData();
    files.forEach((f2) => form.append("files", f2));
    setBusy(true);
    try {
      await api.post("/media", form);
      toast("Upload complete");
      setPage(1);
      reload();
    } catch (err) {
      toast(errorText(err), "error");
    }
    setBusy(false);
  };
  const saveAlt = async (m, alt) => {
    if (alt === m.alt) return;
    try {
      await api.patch(`/media/${m._id}`, { alt });
      m.alt = alt;
      toast("Alt text saved");
    } catch (err) {
      toast(errorText(err), "error");
    }
  };
  const remove = async (m) => {
    if (!await confirm(`Delete "${m.originalName}" permanently?`)) return;
    try {
      await api.delete(`/media/${m._id}`);
      toast("Image deleted");
      reload();
    } catch (err) {
      toast(errorText(err), "error");
    }
  };
  const copy = (url) => navigator.clipboard.writeText(new URL(url, window.location.origin).href).then(() => toast("URL copied"), () => toast("Could not copy", "error"));
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-4 flex flex-wrap gap-2", children: [
      /* @__PURE__ */ jsx("input", { className: "input max-w-xs", placeholder: "Search by name or alt text", value: q, onChange: (e) => {
        setQ(e.target.value);
        setPage(1);
      }, "aria-label": "Search media" }),
      /* @__PURE__ */ jsxs("label", { className: "abtn-dark cursor-pointer", children: [
        /* @__PURE__ */ jsx(Upload, { size: 16 }),
        busy ? "Uploading…" : "Upload images",
        /* @__PURE__ */ jsx("input", { type: "file", className: "sr-only", accept: "image/jpeg,image/png,image/webp,image/avif,image/gif", multiple: true, disabled: busy, onChange: upload })
      ] })
    ] }),
    (data == null ? void 0 : data.provider) === "local" && /* @__PURE__ */ jsx("p", { className: "mb-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-900", children: "Cloudinary is not configured, so images are stored on this server’s disk. Set the Cloudinary variables before deploying to a host with temporary storage." }),
    loading && !data ? /* @__PURE__ */ jsx(Skeleton, {}) : error ? /* @__PURE__ */ jsx(LoadError, { error, reload }) : !data.items.length ? /* @__PURE__ */ jsx(Empty, { text: "No images yet. Upload your first one." }) : /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-3 md:grid-cols-4", children: data.items.map((m) => /* @__PURE__ */ jsxs("div", { className: "acard !p-2", children: [
      /* @__PURE__ */ jsx("button", { type: "button", className: "block w-full", onClick: () => onSelect ? onSelect(m) : window.open(m.url, "_blank", "noopener"), "aria-label": onSelect ? `Select ${m.originalName}` : `Preview ${m.originalName}`, children: /* @__PURE__ */ jsx("img", { src: m.url.replace("-w1600", "-w480"), alt: m.alt, loading: "lazy", className: "aspect-square w-full rounded-lg bg-mint object-cover" }) }),
      /* @__PURE__ */ jsxs("p", { className: "mt-2 truncate text-xs", title: m.originalName, children: [
        m.originalName,
        " · ",
        m.width,
        "×",
        m.height
      ] }),
      /* @__PURE__ */ jsx("input", { className: "input mt-1 !px-2 !py-1 !text-xs", defaultValue: m.alt, placeholder: "Alt text", "aria-label": "Alt text", onBlur: (e) => saveAlt(m, e.target.value) }),
      /* @__PURE__ */ jsxs("div", { className: "mt-2 flex gap-1", children: [
        onSelect && /* @__PURE__ */ jsx("button", { type: "button", className: "abtn-dark !py-1 !text-xs", onClick: () => onSelect(m), children: "Select" }),
        /* @__PURE__ */ jsx("button", { type: "button", className: "abtn-light !px-2 !py-1", onClick: () => copy(m.url), "aria-label": "Copy image URL", children: /* @__PURE__ */ jsx(Copy, { size: 14 }) }),
        /* @__PURE__ */ jsx("button", { type: "button", className: "abtn-light !px-2 !py-1 text-red-700", onClick: () => remove(m), "aria-label": "Delete image", children: /* @__PURE__ */ jsx(Trash2, { size: 14 }) })
      ] })
    ] }, m._id)) }),
    data && /* @__PURE__ */ jsx(Pager, { page: data.page, pages: data.pages, onPage: setPage })
  ] });
}
const PickerModal = ({ onClose, onSelect }) => /* @__PURE__ */ jsx(Modal, { title: "Media library", wide: true, onClose, children: /* @__PURE__ */ jsx(MediaLibrary, { onSelect: (m) => {
  onSelect(m);
  onClose();
} }) });
function MediaPage() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Title, { text: "Media Library" }),
    /* @__PURE__ */ jsx(MediaLibrary, {})
  ] });
}
const B = ({ label, run, on }) => /* @__PURE__ */ jsx("button", { type: "button", onMouseDown: (e) => e.preventDefault(), onClick: run, "aria-pressed": !!on, className: `rounded-md px-2 py-1 text-xs font-semibold ${on ? "bg-forest text-white" : "hover:bg-mint"}`, children: label });
function RichText({ value = "", onChange }) {
  const [picker, setPicker] = useState(false);
  const [, redraw] = useState(0);
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3, 4] } }), LinkExt.configure({ openOnClick: false, HTMLAttributes: { target: null, rel: null } }), Image$1, Table$1, TableRow, TableHeader, TableCell],
    content: value,
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
    onTransaction: () => redraw((n) => n + 1)
  });
  useEffect(() => {
    if (editor && value !== editor.getHTML() && !editor.isFocused) editor.commands.setContent(value || "", false);
  }, [value, editor]);
  if (!editor) return null;
  const c = () => editor.chain().focus();
  const link = () => {
    const url = window.prompt("Link URL (use /page for internal links). Leave empty to remove.", editor.getAttributes("link").href || "");
    if (url === null) return;
    if (!url) c().extendMarkRange("link").unsetLink().run();
    else c().extendMarkRange("link").setLink({ href: url }).run();
  };
  return /* @__PURE__ */ jsxs("div", { className: "rounded-xl border border-forest/15", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-1 border-b border-forest/10 bg-paper p-2", role: "toolbar", "aria-label": "Formatting", children: [
      [2, 3].map((level) => /* @__PURE__ */ jsx(B, { label: `H${level}`, on: editor.isActive("heading", { level }), run: () => c().toggleHeading({ level }).run() }, level)),
      /* @__PURE__ */ jsx(B, { label: "Bold", on: editor.isActive("bold"), run: () => c().toggleBold().run() }),
      /* @__PURE__ */ jsx(B, { label: "Italic", on: editor.isActive("italic"), run: () => c().toggleItalic().run() }),
      /* @__PURE__ */ jsx(B, { label: "• List", on: editor.isActive("bulletList"), run: () => c().toggleBulletList().run() }),
      /* @__PURE__ */ jsx(B, { label: "1. List", on: editor.isActive("orderedList"), run: () => c().toggleOrderedList().run() }),
      /* @__PURE__ */ jsx(B, { label: "Quote", on: editor.isActive("blockquote"), run: () => c().toggleBlockquote().run() }),
      /* @__PURE__ */ jsx(B, { label: "Code", on: editor.isActive("codeBlock"), run: () => c().toggleCodeBlock().run() }),
      /* @__PURE__ */ jsx(B, { label: "Link", on: editor.isActive("link"), run: link }),
      /* @__PURE__ */ jsx(B, { label: "Image", run: () => setPicker(true) }),
      /* @__PURE__ */ jsx(B, { label: "Table", run: () => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() }),
      editor.isActive("table") && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(B, { label: "+ Row", run: () => c().addRowAfter().run() }),
        /* @__PURE__ */ jsx(B, { label: "+ Col", run: () => c().addColumnAfter().run() }),
        /* @__PURE__ */ jsx(B, { label: "− Row", run: () => c().deleteRow().run() }),
        /* @__PURE__ */ jsx(B, { label: "− Col", run: () => c().deleteColumn().run() }),
        /* @__PURE__ */ jsx(B, { label: "Delete table", run: () => c().deleteTable().run() })
      ] }),
      /* @__PURE__ */ jsx(B, { label: "Undo", run: () => c().undo().run() }),
      /* @__PURE__ */ jsx(B, { label: "Redo", run: () => c().redo().run() })
    ] }),
    /* @__PURE__ */ jsx(EditorContent, { editor, className: "prose-js max-h-[32rem] overflow-y-auto px-4 text-sm" }),
    picker && /* @__PURE__ */ jsx(PickerModal, { onClose: () => setPicker(false), onSelect: (m) => c().setImage({ src: m.url, alt: m.alt }).run() })
  ] });
}
const move = (list, i, d) => {
  const n = [...list];
  [n[i], n[i + d]] = [n[i + d], n[i]];
  return n;
};
function ImageInput({ value, onChange }) {
  const [open, setOpen] = useState(false);
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [
    value && /* @__PURE__ */ jsx("img", { src: value, alt: "", className: "h-16 w-24 rounded-lg bg-mint object-cover" }),
    /* @__PURE__ */ jsx("button", { type: "button", className: "abtn-light", onClick: () => setOpen(true), children: value ? "Change image" : "Select or upload" }),
    value && /* @__PURE__ */ jsx("button", { type: "button", className: "text-sm text-red-700 underline", onClick: () => onChange(""), children: "Remove" }),
    open && /* @__PURE__ */ jsx(PickerModal, { onClose: () => setOpen(false), onSelect: (m) => onChange(m.url) })
  ] });
}
function Gallery({ value = [], onChange }) {
  const [open, setOpen] = useState(false);
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-2", children: [
    value.map((url, i) => /* @__PURE__ */ jsxs("div", { className: "relative", children: [
      /* @__PURE__ */ jsx("img", { src: url, alt: "", className: "h-20 w-28 rounded-lg object-cover" }),
      /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "Remove image", className: "absolute -right-1 -top-1 rounded-full bg-red-700 p-1 text-white", onClick: () => onChange(value.filter((_, j) => j !== i)), children: /* @__PURE__ */ jsx(Trash2, { size: 12 }) })
    ] }, url)),
    /* @__PURE__ */ jsxs("button", { type: "button", className: "abtn-light h-20", onClick: () => setOpen(true), children: [
      /* @__PURE__ */ jsx(Plus, { size: 16 }),
      "Add image"
    ] }),
    open && /* @__PURE__ */ jsx(PickerModal, { onClose: () => setOpen(false), onSelect: (m) => !value.includes(m.url) && onChange([...value, m.url]) })
  ] });
}
function Repeater({ value = [], onChange, columns, fixed }) {
  const set2 = (i, k, v) => onChange(value.map((r, j) => j === i ? { ...r, [k]: v } : r));
  return /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
    value.map((row, i) => /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2 rounded-xl bg-paper p-2", children: [
      /* @__PURE__ */ jsx("div", { className: "grid flex-1 gap-2 sm:grid-cols-2", children: columns.map(([k, label, type]) => {
        if (type === "readonly") return /* @__PURE__ */ jsx("span", { className: "self-center text-sm font-medium capitalize", children: row[k] }, k);
        if (type === "checkbox") return /* @__PURE__ */ jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
          /* @__PURE__ */ jsx("input", { type: "checkbox", checked: row[k] !== false, onChange: (e) => set2(i, k, e.target.checked) }),
          label
        ] }, k);
        if (type === "icon") return /* @__PURE__ */ jsx(IconSelect, { value: row[k], onChange: (v) => set2(i, k, v) }, k);
        const P = { className: "input !text-xs", placeholder: label, "aria-label": label, value: row[k] || "", onChange: (e) => set2(i, k, e.target.value) };
        return type === "textarea" ? /* @__PURE__ */ jsx("textarea", { rows: "2", ...P, className: "input !text-xs sm:col-span-2" }, k) : /* @__PURE__ */ jsx("input", { ...P }, k);
      }) }),
      /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "Move up", disabled: !i, className: "disabled:opacity-20", onClick: () => onChange(move(value, i, -1)), children: /* @__PURE__ */ jsx(ArrowUp, { size: 16 }) }),
      /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "Move down", disabled: i === value.length - 1, className: "disabled:opacity-20", onClick: () => onChange(move(value, i, 1)), children: /* @__PURE__ */ jsx(ArrowDown, { size: 16 }) }),
      !fixed && /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "Remove row", className: "text-red-700", onClick: () => onChange(value.filter((_, j) => j !== i)), children: /* @__PURE__ */ jsx(Trash2, { size: 16 }) })
    ] }, i)),
    !fixed && /* @__PURE__ */ jsxs("button", { type: "button", className: "abtn-light", onClick: () => onChange([...value, {}]), children: [
      /* @__PURE__ */ jsx(Plus, { size: 14 }),
      "Add"
    ] })
  ] });
}
const IconSelect = ({ value = "Sparkles", onChange }) => /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
  /* @__PURE__ */ jsx(Icon, { name: value, size: 20 }),
  /* @__PURE__ */ jsx("select", { className: "input !text-xs", "aria-label": "Icon", value, onChange: (e) => onChange(e.target.value), children: Object.keys(ICONS).map((k) => /* @__PURE__ */ jsx("option", { children: k }, k)) })
] });
function RefSelect({ resource, value, onChange, multi }) {
  const { data } = useLoad(() => api.get(`/${resource}`, { params: { admin: 1, limit: 200 } }), [resource]);
  const items = (data == null ? void 0 : data.items) || [];
  const label = (x) => x.name || x.title || x.clientName;
  const id = (v) => (v == null ? void 0 : v._id) || v;
  if (multi) {
    const ids = (value || []).map(id);
    return items.length ? /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-3", children: items.map((x) => /* @__PURE__ */ jsxs("label", { className: "flex items-center gap-1.5 text-sm", children: [
      /* @__PURE__ */ jsx("input", { type: "checkbox", checked: ids.includes(x._id), onChange: (e) => onChange(e.target.checked ? [...ids, x._id] : ids.filter((i) => i !== x._id)) }),
      label(x)
    ] }, x._id)) }) : /* @__PURE__ */ jsxs("p", { className: "text-sm text-ink/60", children: [
      "None yet. Create them under ",
      resource,
      "."
    ] });
  }
  return /* @__PURE__ */ jsxs("select", { className: "input", value: id(value) || "", onChange: (e) => onChange(e.target.value), children: [
    /* @__PURE__ */ jsx("option", { value: "", children: "None" }),
    items.map((x) => /* @__PURE__ */ jsx("option", { value: x._id, children: label(x) }, x._id))
  ] });
}
const toLocal = (d) => {
  if (!d) return "";
  const x = new Date(d);
  return new Date(x - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
};
function FieldInput({ field, value, onChange, id }) {
  const t2 = field.type || "text";
  if (t2 === "textarea") return /* @__PURE__ */ jsx("textarea", { id, rows: field.rows || 3, className: "input", value: value || "", onChange: (e) => onChange(e.target.value) });
  if (t2 === "richtext") return /* @__PURE__ */ jsx(RichText, { value: value || "", onChange });
  if (t2 === "image") return /* @__PURE__ */ jsx(ImageInput, { value, onChange });
  if (t2 === "images") return /* @__PURE__ */ jsx(Gallery, { value, onChange });
  if (t2 === "list") return /* @__PURE__ */ jsx("textarea", { id, rows: "4", className: "input", placeholder: "One item per line", value: (value || []).join("\n"), onChange: (e) => onChange(e.target.value.split("\n")) });
  if (t2 === "repeater") return /* @__PURE__ */ jsx(Repeater, { value, onChange, columns: field.columns, fixed: field.fixed });
  if (t2 === "icon") return /* @__PURE__ */ jsx(IconSelect, { value, onChange });
  if (t2 === "select") return /* @__PURE__ */ jsx("select", { id, className: "input", value: value ?? "", onChange: (e) => onChange(e.target.value), children: field.options.map((o) => /* @__PURE__ */ jsx("option", { value: o, children: o || "Not set" }, o)) });
  if (t2 === "ref") return /* @__PURE__ */ jsx(RefSelect, { resource: field.resource, value, onChange });
  if (t2 === "refs") return /* @__PURE__ */ jsx(RefSelect, { resource: field.resource, value, onChange, multi: true });
  if (t2 === "checkbox") return /* @__PURE__ */ jsxs("label", { className: "flex items-center gap-2 text-sm", children: [
    /* @__PURE__ */ jsx("input", { id, type: "checkbox", checked: !!value, onChange: (e) => onChange(e.target.checked) }),
    field.hint || "Yes"
  ] });
  if (t2 === "datetime") return /* @__PURE__ */ jsx("input", { id, type: "datetime-local", className: "input", value: toLocal(value), onChange: (e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : "") });
  return /* @__PURE__ */ jsx("input", { id, type: t2 === "number" ? "number" : t2, min: field.min, max: field.max, className: "input", value: value ?? "", onChange: (e) => onChange(e.target.value) });
}
const Field = ({ field, value, onChange, error }) => /* @__PURE__ */ jsxs("div", { className: field.half ? "" : "md:col-span-2", children: [
  /* @__PURE__ */ jsxs("label", { className: "label", htmlFor: `f-${field.name}`, children: [
    field.label,
    field.required && " *"
  ] }),
  /* @__PURE__ */ jsx(FieldInput, { id: `f-${field.name}`, field, value, onChange }),
  field.help && /* @__PURE__ */ jsx("p", { className: "mt-1 text-xs text-ink/50", children: field.help }),
  error && /* @__PURE__ */ jsx("p", { className: "err", children: error })
] });
const textOf = (html = "") => html.replace(/<[^>]*>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
const syllables = (w) => Math.max(1, (w.toLowerCase().replace(/e$/, "").match(/[aeiouy]+/g) || []).length);
function analyze({ seoTitle = "", description = "", keyword = "", slug = "", html = "", hasImage, imageAlt = "", duplicates = {}, minWords = 300 }) {
  const checks = [];
  const add = (label, level, advice, weight = 1) => checks.push({ label, level, advice, weight });
  const text = textOf(html);
  const words = text.split(" ").filter(Boolean);
  const kw = keyword.trim().toLowerCase();
  const has = (s) => s.toLowerCase().includes(kw);
  const t2 = seoTitle.length;
  add("SEO title length", t2 >= 30 && t2 <= 60 ? "good" : t2 && t2 <= 70 ? "warn" : "bad", t2 ? `${t2} characters. Aim for 30–60.` : "Add an SEO title.", 2);
  const d = description.length;
  add("Meta description length", d >= 120 && d <= 160 ? "good" : d >= 70 && d <= 180 ? "warn" : "bad", d ? `${d} characters. Aim for 120–160.` : "Add a meta description.", 2);
  add("Missing metadata", t2 && d && kw ? "good" : t2 && d ? "warn" : "bad", t2 && d && kw ? "Title, description and focus keyword are set." : "Set the SEO title, meta description and focus keyword.");
  if (!kw) add("Focus keyword", "bad", "Choose one focus keyword to unlock the keyword checks.", 4);
  else {
    const count = text.toLowerCase().split(kw).length - 1;
    const density = words.length ? count * kw.split(/\s+/).length * 100 / words.length : 0;
    add("Focus keyword usage", count && density <= 3 ? "good" : count ? "warn" : "bad", count ? `Used ${count} time(s), ${density.toFixed(1)}%.${density > 3 ? " This reads as repetitive." : ""}` : "Mention the keyword naturally in the content.", 2);
    add("Keyword in title", has(seoTitle) ? "good" : "bad", has(seoTitle) ? "Found in the title." : "Include the keyword in the SEO title.", 2);
    add("Keyword in URL", slug.includes(kw.replace(/[^a-z0-9]+/g, "-")) ? "good" : "warn", "A short URL containing the keyword helps readers. Do not change published URLs just for this.");
    const headings = [...html.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/g)].map((m) => textOf(m[1]));
    add("Keyword in headings", headings.some(has) ? "good" : "warn", headings.some(has) ? "Found in a subheading." : "Use the keyword in one H2 or H3 where natural.");
  }
  const levels = [...html.matchAll(/<h([1-4])/g)].map((m) => Number(m[1]));
  const skipped = levels.some((l, i) => l - (levels[i - 1] || 1) > 1);
  add("Heading structure", levels.length && !skipped && !levels.includes(1) ? "good" : words.length < 150 || levels.length ? "warn" : "bad", !levels.length ? "Break content up with H2 subheadings." : skipped ? "Do not skip heading levels (H2 then H3)." : "The page title is the H1; subheadings follow a logical order.");
  add("Content length", words.length >= minWords ? "good" : words.length >= minWords / 2 ? "warn" : "bad", `${words.length} words. Aim for at least ${minWords} useful words.`, 2);
  const imgs = [...html.matchAll(/<img[^>]*>/g)].map((m) => m[0]);
  const missing = imgs.filter((i) => !/alt="[^"]+"/.test(i)).length + (hasImage && !imageAlt ? 1 : 0);
  add("Image alt attributes", missing ? "bad" : "good", missing ? `${missing} image(s) need alt text.` : "All images have alt text, or there are none.");
  const hrefs = [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
  const internal = hrefs.filter((h) => h.startsWith("/")).length;
  add("Internal links", internal ? "good" : "warn", internal ? `${internal} internal link(s).` : "Link to a related page on your site.");
  const external = hrefs.filter((h) => /^https?:/.test(h)).length;
  add("External links", external ? "good" : "warn", external ? `${external} external link(s).` : "Consider citing a trustworthy source.");
  const dup = [.../* @__PURE__ */ new Set([...duplicates.title || [], ...duplicates.description || []])];
  add("Duplicate metadata", dup.length ? "bad" : "good", dup.length ? `Also used on: ${dup.join(", ")}` : "No duplicates found.", 2);
  if (words.length >= 50) {
    const sentences = Math.max(1, (html.replace(/<\/(p|li|h[2-4])>/g, ". ").replace(/<[^>]*>/g, " ").match(/[^.!?]+[.!?]+/g) || []).filter((s) => /\w/.test(s)).length);
    const flesch = 206.835 - 1.015 * (words.length / sentences) - 84.6 * (words.reduce((n, w) => n + syllables(w), 0) / words.length);
    add("Readability", flesch >= 55 ? "good" : flesch >= 35 ? "warn" : "bad", `Reading ease ${Math.round(flesch)} (English estimate). Shorter sentences and simpler words help.`);
  } else add("Readability", "warn", "Add more content to measure readability.");
  const total = checks.reduce((n, c) => n + c.weight, 0);
  const score = Math.round(checks.reduce((n, c) => n + c.weight * { good: 1, warn: 0.5, bad: 0 }[c.level], 0) / total * 100);
  return { score, checks };
}
const FIELDS = [
  { name: "title", label: "SEO title" },
  { name: "description", label: "Meta description", type: "textarea" },
  { name: "focusKeyword", label: "Focus keyword", half: true },
  { name: "keywords", label: "Secondary keywords", help: "For your planning. Not published on the page.", half: true },
  { name: "canonical", label: "Canonical URL", help: "Leave empty to use this page’s own URL." },
  { name: "breadcrumbTitle", label: "Breadcrumb title", help: "Short name shown in breadcrumbs. Leave empty to use the page title.", half: true },
  { name: "imageAlt", label: "Image alt text", half: true },
  { name: "ogTitle", label: "Open Graph title", half: true },
  { name: "ogDescription", label: "Open Graph description", half: true },
  { name: "ogImage", label: "Open Graph / social image", type: "image" },
  { name: "twitterCard", label: "X card type", type: "select", options: ["summary_large_image", "summary"], half: true },
  { name: "twitterTitle", label: "X title", half: true },
  { name: "twitterDescription", label: "X description", half: true },
  { name: "twitterImage", label: "X image", type: "image" },
  { name: "noindex", label: "Indexing", type: "checkbox", hint: "Hide from search engines (noindex)", half: true },
  { name: "nofollow", label: "Links", type: "checkbox", hint: "Do not follow links (nofollow)", half: true },
  { name: "schemaEnabled", label: "Structured data", type: "checkbox", hint: "Output JSON-LD for this page" }
];
const LIMITS = { title: [30, 60], description: [120, 160] };
function Counter({ value = "", range: [min, max] }) {
  const n = value.length;
  return /* @__PURE__ */ jsxs("p", { className: `mt-1 text-xs ${n >= min && n <= max ? "text-green-700" : "text-orange-600"}`, "aria-live": "polite", children: [
    n,
    " characters (aim for ",
    min,
    "–",
    max,
    ")"
  ] });
}
const clip = (s, n) => s.length > n ? `${s.slice(0, n - 1)}…` : s;
function SeoPanel({ seo = {}, onChange, path, fallbackTitle = "", fallbackDescription = "", html, image, imageAlt, id, minWords, publishedAt, updatedAt }) {
  var _a;
  const [mobile, setMobile] = useState(false);
  const [duplicates, setDup] = useState({});
  const [targets, setTargets] = useState([]);
  useEffect(() => {
    api.get("/seo/link-targets").then((r) => setTargets(r.data.items)).catch(() => {
    });
  }, []);
  const title = seo.title || (fallbackTitle ? `${fallbackTitle} | JustScale` : "");
  const description = seo.description || fallbackDescription;
  useEffect(() => {
    const t2 = setTimeout(() => api.get("/seo/check-duplicate", { params: { title: seo.title, description: seo.description, id } }).then((r) => setDup(r.data)).catch(() => {
    }), 500);
    return () => clearTimeout(t2);
  }, [seo.title, seo.description, id]);
  const result = analyze({ seoTitle: title, description, keyword: seo.focusKeyword, slug: path, html, hasImage: !!image, imageAlt: imageAlt || seo.imageAlt, duplicates, minWords });
  const url = seo.canonical && /^https?:/.test(seo.canonical) ? seo.canonical : `${window.location.origin}${seo.canonical || path}`;
  const social = seo.ogImage || image;
  const blockers = result.checks.filter((c) => c.level === "bad");
  const readiness = seo.noindex ? "Hidden from search (noindex)" : !title || !description || ((_a = duplicates.title) == null ? void 0 : _a.length) ? "Not ready: fix the title or description first" : blockers.length ? `Can publish, ${blockers.length} item(s) to improve` : "Ready";
  const text = String(html || "").replace(/<[^>]*>/g, " ").toLowerCase();
  const suggestions = targets.filter((t2) => t2.url !== path && !String(html || "").includes(`href="${t2.url}"`)).map((t2) => ({ ...t2, hits: `${t2.title} ${t2.keyword}`.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !["and", "the", "for"].includes(w) && text.includes(w)).length })).filter((t2) => t2.hits > 0).sort((a, b) => b.hits - a.hits).slice(0, 5);
  const day = (d) => d ? new Date(d).toLocaleDateString("en-IN") : "not yet";
  const colour = { good: "bg-green-600", warn: "bg-orange-500", bad: "bg-red-600" };
  const names = { good: "Good", warn: "Needs improvement", bad: "Critical" };
  return /* @__PURE__ */ jsxs("section", { className: "acard mt-5", children: [
    /* @__PURE__ */ jsx("h2", { className: "mb-1 text-lg font-bold", children: "Search engine optimisation" }),
    /* @__PURE__ */ jsxs("p", { className: "mb-4 text-sm", children: [
      /* @__PURE__ */ jsx("b", { children: "SEO readiness:" }),
      " ",
      readiness,
      (publishedAt || updatedAt) && /* @__PURE__ */ jsxs("span", { className: "block text-xs text-ink/60", children: [
        "Published: ",
        day(publishedAt),
        " · Last updated: ",
        day(updatedAt)
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "grid gap-4 md:grid-cols-2", children: FIELDS.map((f2) => /* @__PURE__ */ jsxs("div", { className: f2.half ? "" : "md:col-span-2", children: [
      /* @__PURE__ */ jsx(Field, { field: { ...f2, half: true }, value: f2.name === "schemaEnabled" ? seo.schemaEnabled !== false : seo[f2.name], onChange: (v) => onChange({ ...seo, [f2.name]: v }) }),
      LIMITS[f2.name] && /* @__PURE__ */ jsx(Counter, { value: seo[f2.name], range: LIMITS[f2.name] })
    ] }, f2.name)) }),
    suggestions.length > 0 && /* @__PURE__ */ jsxs("div", { className: "mt-6", children: [
      /* @__PURE__ */ jsx("h3", { className: "font-bold", children: "Internal linking suggestions" }),
      /* @__PURE__ */ jsx("ul", { className: "mt-2 space-y-1 text-sm", children: suggestions.map((t2) => /* @__PURE__ */ jsxs("li", { children: [
        t2.title,
        " ",
        /* @__PURE__ */ jsx("code", { className: "rounded bg-mint px-1", children: t2.url })
      ] }, t2.url)) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-8 grid gap-6 lg:grid-cols-2", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-2 flex items-center gap-2", children: [
          /* @__PURE__ */ jsx("h3", { className: "font-bold", children: "Google preview" }),
          ["Desktop", "Mobile"].map((m) => /* @__PURE__ */ jsx("button", { type: "button", className: mobile === (m === "Mobile") ? "abtn-dark !py-1" : "abtn-light !py-1", onClick: () => setMobile(m === "Mobile"), children: m }, m))
        ] }),
        /* @__PURE__ */ jsxs("div", { className: `rounded-xl border p-4 font-[arial] ${mobile ? "max-w-[360px]" : "max-w-[600px]"}`, children: [
          /* @__PURE__ */ jsx("p", { className: "truncate text-xs text-[#202124]", children: url }),
          /* @__PURE__ */ jsx("p", { className: "mt-1 text-xl leading-6 text-[#1a0dab]", children: clip(title || "Untitled", mobile ? 70 : 60) }),
          /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-[#4d5156]", children: clip(description || "No description set.", mobile ? 120 : 160) })
        ] }),
        /* @__PURE__ */ jsx("h3", { className: "mb-2 mt-6 font-bold", children: "Social previews" }),
        /* @__PURE__ */ jsx("div", { className: "grid gap-3 sm:grid-cols-3", children: ["Facebook", "LinkedIn", "X"].map((n) => {
          const x = n === "X";
          const img = x && seo.twitterImage || social;
          return /* @__PURE__ */ jsxs("figure", { children: [
            /* @__PURE__ */ jsxs("div", { className: `overflow-hidden border ${x ? "rounded-2xl" : "rounded-md"}`, children: [
              img ? /* @__PURE__ */ jsx("img", { src: img, alt: "", className: "aspect-[1.91/1] w-full object-cover" }) : /* @__PURE__ */ jsx("div", { className: "grid aspect-[1.91/1] place-items-center bg-mint text-xs", children: "No image" }),
              /* @__PURE__ */ jsxs("div", { className: `p-2 text-xs ${n === "Facebook" ? "bg-gray-100" : ""}`, children: [
                /* @__PURE__ */ jsx("p", { className: "truncate uppercase text-gray-500", children: new URL(url, window.location.origin).host }),
                /* @__PURE__ */ jsx("p", { className: "line-clamp-2 font-semibold", children: x && seo.twitterTitle || seo.ogTitle || title }),
                n !== "LinkedIn" && /* @__PURE__ */ jsx("p", { className: "line-clamp-2 text-gray-600", children: x && seo.twitterDescription || seo.ogDescription || description })
              ] })
            ] }),
            /* @__PURE__ */ jsx("figcaption", { className: "mt-1 text-center text-xs text-ink/50", children: n })
          ] }, n);
        }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsxs("h3", { className: "font-bold", children: [
          "SEO score: ",
          /* @__PURE__ */ jsxs("span", { className: result.score >= 75 ? "text-green-700" : result.score >= 50 ? "text-orange-600" : "text-red-700", children: [
            result.score,
            "/100"
          ] })
        ] }),
        /* @__PURE__ */ jsx("p", { className: "mb-3 text-xs text-ink/60", children: "An internal content checklist, not a Google ranking score." }),
        /* @__PURE__ */ jsx("ul", { className: "space-y-2", children: result.checks.map((c) => /* @__PURE__ */ jsxs("li", { className: "flex gap-2 text-sm", children: [
          /* @__PURE__ */ jsx("span", { className: `mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${colour[c.level]}`, title: names[c.level] }),
          /* @__PURE__ */ jsxs("span", { children: [
            /* @__PURE__ */ jsx("b", { children: c.label }),
            " ",
            /* @__PURE__ */ jsxs("span", { className: "sr-only", children: [
              "(",
              names[c.level],
              ")"
            ] }),
            /* @__PURE__ */ jsx("span", { className: "block text-xs text-ink/60", children: c.advice })
          ] })
        ] }, c.label)) })
      ] })
    ] })
  ] });
}
function ResourceList({ name }) {
  const cfg = RESOURCES[name];
  const [params] = useSearchParams();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState(params.get("q") || "");
  const [status2, setStatus] = useState("");
  const { toast, confirm } = useUI();
  const { data, loading, error, reload } = useLoad(() => api.get(`/${name}`, { params: { admin: 1, page, q, status: status2 } }), [name, page, q, status2]);
  const hasStatus = cfg.columns.some(([k]) => k === "status");
  const act = async (fn, message) => {
    try {
      await fn();
      toast(message);
      reload();
    } catch (e) {
      toast(errorText(e), "error");
    }
  };
  const remove = async (item) => {
    if (await confirm(`Delete this ${cfg.one}? This cannot be undone.`)) act(() => api.delete(`/${name}/${item._id}`), "Deleted");
  };
  const reorder = (i, d) => act(async () => {
    const all = (await api.get(`/${name}`, { params: { admin: 1, limit: 200 } })).data.items.map((x) => x._id);
    const at = all.indexOf(data.items[i]._id);
    if (at + d < 0 || at + d >= all.length) return;
    [all[at], all[at + d]] = [all[at + d], all[at]];
    await api.put(`/${name}/reorder`, { ids: all });
  }, "Order updated");
  const show = (item, key) => {
    var _a;
    if (key === "status") return /* @__PURE__ */ jsx(Status, { value: item.status });
    if (key === "featured") return item.featured ? "Yes" : "—";
    if (key === "category") return ((_a = item.category) == null ? void 0 : _a.name) || "—";
    if (key === "publishedAt") return formatDate(item.publishedAt) || "—";
    return item[key] || "—";
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Title, { text: cfg.title, children: /* @__PURE__ */ jsxs(Link, { to: `/admin/${name}/new`, className: "abtn-dark", children: [
      /* @__PURE__ */ jsx(Plus, { size: 16 }),
      "Add ",
      cfg.one
    ] }) }),
    cfg.note && /* @__PURE__ */ jsx("p", { className: "mb-3 text-sm text-ink/60", children: cfg.note }),
    /* @__PURE__ */ jsxs("div", { className: "mb-4 flex flex-wrap gap-2", children: [
      /* @__PURE__ */ jsx("input", { className: "input max-w-xs", placeholder: "Search", "aria-label": "Search", value: q, onChange: (e) => {
        setQ(e.target.value);
        setPage(1);
      } }),
      hasStatus && /* @__PURE__ */ jsx("select", { className: "input max-w-[12rem]", "aria-label": "Filter by status", value: status2, onChange: (e) => {
        setStatus(e.target.value);
        setPage(1);
      }, children: ["", "draft", "published", "scheduled", "unpublished"].map((s) => /* @__PURE__ */ jsx("option", { value: s, children: s || "All statuses" }, s)) })
    ] }),
    loading && !data ? /* @__PURE__ */ jsx(Skeleton, {}) : error ? /* @__PURE__ */ jsx(LoadError, { error, reload }) : !data.items.length ? /* @__PURE__ */ jsx(Empty, { text: `No ${cfg.title.toLowerCase()} found.` }) : /* @__PURE__ */ jsx("div", { className: "acard overflow-x-auto !p-0", children: /* @__PURE__ */ jsxs("table", { className: "w-full min-w-[520px] text-left text-sm", children: [
      /* @__PURE__ */ jsx("thead", { className: "bg-paper", children: /* @__PURE__ */ jsxs("tr", { children: [
        cfg.columns.map(([, label]) => /* @__PURE__ */ jsx("th", { className: "p-3", children: label }, label)),
        /* @__PURE__ */ jsx("th", { className: "p-3 text-right", children: "Actions" })
      ] }) }),
      /* @__PURE__ */ jsx("tbody", { children: data.items.map((item, i) => /* @__PURE__ */ jsxs("tr", { className: "border-t border-forest/5", children: [
        cfg.columns.map(([key]) => /* @__PURE__ */ jsx("td", { className: "max-w-xs truncate p-3", children: show(item, key) }, key)),
        /* @__PURE__ */ jsx("td", { className: "p-3", children: /* @__PURE__ */ jsxs("div", { className: "flex justify-end gap-1", children: [
          cfg.reorder && !q && !status2 && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx("button", { className: "abtn-light !px-2", "aria-label": "Move up", onClick: () => reorder(i, -1), children: /* @__PURE__ */ jsx(ArrowUp, { size: 14 }) }),
            /* @__PURE__ */ jsx("button", { className: "abtn-light !px-2", "aria-label": "Move down", onClick: () => reorder(i, 1), children: /* @__PURE__ */ jsx(ArrowDown, { size: 14 }) })
          ] }),
          hasStatus && /* @__PURE__ */ jsx("button", { className: "abtn-light !py-1 !text-xs", onClick: () => act(() => api.patch(`/${name}/${item._id}`, { status: item.status === "published" || item.status === "scheduled" ? "unpublished" : "published" }), "Status updated"), children: item.status === "published" || item.status === "scheduled" ? "Unpublish" : "Publish" }),
          /* @__PURE__ */ jsx(Link, { className: "abtn-light !px-2", "aria-label": "Edit", to: `/admin/${name}/${item._id}`, children: /* @__PURE__ */ jsx(Pencil, { size: 14 }) }),
          /* @__PURE__ */ jsx("button", { className: "abtn-light !px-2 text-red-700", "aria-label": "Delete", onClick: () => remove(item), children: /* @__PURE__ */ jsx(Trash2, { size: 14 }) })
        ] }) })
      ] }, item._id)) })
    ] }) }),
    data && /* @__PURE__ */ jsx(Pager, { page: data.page, pages: data.pages, onPage: setPage })
  ] });
}
const tidy = (values, fields) => {
  var _a;
  const out = { ...values };
  for (const f2 of fields) {
    if (f2.type === "list") out[f2.name] = (out[f2.name] || []).map((x) => x.trim()).filter(Boolean);
    if (f2.type === "repeater") out[f2.name] = (out[f2.name] || []).filter((r) => Object.values(r).some((v) => String(v || "").trim()));
    if (f2.type === "number" && out[f2.name] === "") out[f2.name] = null;
    if (f2.type === "ref") out[f2.name] = ((_a = out[f2.name]) == null ? void 0 : _a._id) || out[f2.name] || "";
    if (f2.type === "refs") out[f2.name] = (out[f2.name] || []).map((x) => x._id || x);
  }
  return out;
};
function ResourceForm({ name }) {
  const cfg = RESOURCES[name];
  const { id } = useParams();
  const isNew = id === "new";
  const navigate = useNavigate();
  const { toast } = useUI();
  const [preview, setPreview] = useState(false);
  const { data, loading, error, reload } = useLoad(() => isNew ? Promise.resolve({ data: { item: cfg.defaults } }) : api.get(`/${name}/${id}`), [name, id]);
  const { control, handleSubmit, reset, watch, formState: { isSubmitting, isDirty } } = useForm({ defaultValues: cfg.defaults });
  useEffect(() => {
    if (data) reset(data.item);
  }, [data, reset]);
  useEffect(() => {
    const warn = (e) => isDirty && e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);
  const save = async (values) => {
    try {
      const body = tidy(values, cfg.fields);
      const res = isNew ? await api.post(`/${name}`, body) : await api.put(`/${name}/${id}`, body);
      toast("Saved");
      reset(res.data.item);
      if (isNew) navigate(`/admin/${name}/${res.data.item._id}`, { replace: true });
      else reload();
    } catch (e) {
      toast(errorText(e), "error");
    }
  };
  if (loading && !data) return /* @__PURE__ */ jsx(Skeleton, {});
  if (error) return /* @__PURE__ */ jsx(LoadError, { error, reload });
  const v = watch();
  const html = name === "blog" ? v.content : name === "services" ? v.description : ["description", "challenge", "strategy", "results", "outcome"].map((k) => v[k] || "").join("");
  return /* @__PURE__ */ jsxs("form", { onSubmit: handleSubmit(save), noValidate: true, children: [
    /* @__PURE__ */ jsxs(Title, { text: isNew ? `New ${cfg.one}` : `Edit ${cfg.one}`, children: [
      /* @__PURE__ */ jsx(Link, { className: "abtn-light", to: `/admin/${name}`, children: "Back" }),
      cfg.preview && /* @__PURE__ */ jsxs("button", { type: "button", className: "abtn-light", onClick: () => setPreview(true), children: [
        /* @__PURE__ */ jsx(Eye, { size: 16 }),
        "Preview"
      ] }),
      cfg.path && !isNew && v.status === "published" && /* @__PURE__ */ jsxs("a", { className: "abtn-light", href: cfg.path + v.slug, target: "_blank", rel: "noopener noreferrer", children: [
        /* @__PURE__ */ jsx(ExternalLink, { size: 16 }),
        "View live"
      ] }),
      /* @__PURE__ */ jsx("button", { className: "abtn-dark", disabled: isSubmitting, children: isSubmitting ? "Saving…" : "Save" })
    ] }),
    cfg.note && /* @__PURE__ */ jsx("p", { className: "mb-3 text-sm text-ink/60", children: cfg.note }),
    /* @__PURE__ */ jsx("div", { className: "acard grid gap-4 md:grid-cols-2", children: cfg.fields.map((f2) => /* @__PURE__ */ jsx(Controller, { name: f2.name, control, rules: f2.required ? { validate: (x) => !!String(x || "").trim() || `${f2.label} is required` } : {}, render: ({ field, fieldState }) => {
      var _a;
      return /* @__PURE__ */ jsx(Field, { field: f2, value: field.value, onChange: field.onChange, error: (_a = fieldState.error) == null ? void 0 : _a.message });
    } }, f2.name)) }),
    cfg.seo && /* @__PURE__ */ jsx(Controller, { name: "seo", control, render: ({ field }) => {
      var _a;
      return /* @__PURE__ */ jsx(SeoPanel, { seo: field.value || {}, onChange: field.onChange, path: cfg.path + (v.slug || (v.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-")), fallbackTitle: v.title, fallbackDescription: v.shortDescription || v.excerpt || "", html: html || "", image: v.image, imageAlt: v.imageAlt || ((_a = field.value) == null ? void 0 : _a.imageAlt) || "", id: isNew ? "" : id, minWords: cfg.minWords, publishedAt: v.publishedAt || (v.status === "published" ? v.createdAt : null), updatedAt: v.updatedAt });
    } }),
    /* @__PURE__ */ jsx("div", { className: "mt-4 text-right", children: /* @__PURE__ */ jsx("button", { className: "abtn-dark", disabled: isSubmitting, children: isSubmitting ? "Saving…" : "Save" }) }),
    preview && /* @__PURE__ */ jsx(Modal, { wide: true, title: "Article preview", onClose: () => setPreview(false), children: /* @__PURE__ */ jsx("div", { className: "-mt-24", children: /* @__PURE__ */ jsx(ArticleView, { item: { ...v, tags: [], category: null, publishedAt: v.publishedAt || /* @__PURE__ */ new Date(), updatedAt: /* @__PURE__ */ new Date(), faqs: (v.faqs || []).filter((f2) => f2.question), authorName: v.authorName || "JustScale" } }) }) })
  ] });
}
const STATUSES = ["New", "Contacted", "Follow-up", "Proposal Sent", "Converted", "Closed"];
function Leads({ base, title, onRead }) {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [status2, setStatus] = useState("");
  const [lead, setLead] = useState(null);
  const [params, setParams] = useSearchParams();
  const { toast, confirm } = useUI();
  const { data, loading, error, reload } = useLoad(() => api.get(`/${base}`, { params: { page, q, status: status2 } }), [base, page, q, status2]);
  const open = async (id) => {
    try {
      setLead((await api.get(`/${base}/${id}`)).data.item);
      reload();
      onRead();
    } catch (e) {
      toast(errorText(e), "error");
    }
  };
  const openId = params.get("open");
  useEffect(() => {
    if (openId) {
      open(openId);
      setParams({}, { replace: true });
    }
  }, [openId]);
  const save = async () => {
    try {
      await api.patch(`/${base}/${lead._id}`, { status: lead.status, notes: lead.notes });
      toast("Lead updated");
      setLead(null);
      reload();
    } catch (e) {
      toast(errorText(e), "error");
    }
  };
  const remove = async (id) => {
    if (!await confirm("Delete this lead permanently?")) return;
    try {
      await api.delete(`/${base}/${id}`);
      toast("Lead deleted");
      setLead(null);
      reload();
      onRead();
    } catch (e) {
      toast(errorText(e), "error");
    }
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Title, { text: title, children: /* @__PURE__ */ jsxs("a", { className: "abtn-light", href: `/api/${base}/export?${new URLSearchParams({ q, status: status2 })}`, children: [
      /* @__PURE__ */ jsx(Download, { size: 16 }),
      "Export CSV"
    ] }) }),
    /* @__PURE__ */ jsxs("div", { className: "mb-4 flex flex-wrap gap-2", children: [
      /* @__PURE__ */ jsx("input", { className: "input max-w-xs", placeholder: "Search name, email, website", "aria-label": "Search leads", value: q, onChange: (e) => {
        setQ(e.target.value);
        setPage(1);
      } }),
      /* @__PURE__ */ jsxs("select", { className: "input max-w-[12rem]", "aria-label": "Filter by status", value: status2, onChange: (e) => {
        setStatus(e.target.value);
        setPage(1);
      }, children: [
        /* @__PURE__ */ jsx("option", { value: "", children: "All statuses" }),
        STATUSES.map((s) => /* @__PURE__ */ jsx("option", { children: s }, s))
      ] })
    ] }),
    loading && !data ? /* @__PURE__ */ jsx(Skeleton, {}) : error ? /* @__PURE__ */ jsx(LoadError, { error, reload }) : !data.items.length ? /* @__PURE__ */ jsx(Empty, { text: "No leads yet." }) : /* @__PURE__ */ jsx("div", { className: "acard overflow-x-auto !p-0", children: /* @__PURE__ */ jsxs("table", { className: "w-full min-w-[640px] text-left text-sm", children: [
      /* @__PURE__ */ jsx("thead", { className: "bg-paper", children: /* @__PURE__ */ jsx("tr", { children: ["Name", "Email", "Service", "Submitted", "Status", ""].map((h) => /* @__PURE__ */ jsx("th", { className: "p-3", children: h }, h)) }) }),
      /* @__PURE__ */ jsx("tbody", { children: data.items.map((l) => /* @__PURE__ */ jsxs("tr", { className: `border-t border-forest/5 ${l.read ? "" : "bg-mint/40 font-semibold"}`, children: [
        /* @__PURE__ */ jsxs("td", { className: "p-3", children: [
          /* @__PURE__ */ jsx("button", { className: "text-left underline", onClick: () => open(l._id), children: l.name }),
          !l.read && /* @__PURE__ */ jsx("span", { className: "ml-2 text-xs text-forest", children: "Unread" })
        ] }),
        /* @__PURE__ */ jsx("td", { className: "p-3", children: l.email }),
        /* @__PURE__ */ jsx("td", { className: "p-3", children: l.service || "—" }),
        /* @__PURE__ */ jsx("td", { className: "p-3", children: formatDate(l.createdAt) }),
        /* @__PURE__ */ jsx("td", { className: "p-3", children: l.status }),
        /* @__PURE__ */ jsx("td", { className: "p-3 text-right", children: /* @__PURE__ */ jsx("button", { className: "text-red-700", "aria-label": "Delete lead", onClick: () => remove(l._id), children: /* @__PURE__ */ jsx(Trash2, { size: 16 }) }) })
      ] }, l._id)) })
    ] }) }),
    data && /* @__PURE__ */ jsx(Pager, { page: data.page, pages: data.pages, onPage: setPage }),
    lead && /* @__PURE__ */ jsxs(Modal, { title: lead.name, onClose: () => setLead(null), children: [
      /* @__PURE__ */ jsx("dl", { className: "grid grid-cols-[7rem_1fr] gap-2 text-sm", children: [["Email", lead.email], ["Phone", lead.phone], ["Website", lead.website], ["Business", lead.business], ["Service", lead.service], ["Submitted", new Date(lead.createdAt).toLocaleString()], ["Message", lead.message]].filter(([, v]) => v).map(([k, v]) => /* @__PURE__ */ jsxs("div", { className: "contents", children: [
        /* @__PURE__ */ jsx("dt", { className: "text-ink/50", children: k }),
        /* @__PURE__ */ jsx("dd", { className: "whitespace-pre-wrap break-words", children: k === "Email" ? /* @__PURE__ */ jsx("a", { className: "underline", href: `mailto:${v}`, children: v }) : v })
      ] }, k)) }),
      /* @__PURE__ */ jsx("label", { className: "label mt-4", htmlFor: "ls", children: "Lead status" }),
      /* @__PURE__ */ jsx("select", { id: "ls", className: "input", value: lead.status, onChange: (e) => setLead({ ...lead, status: e.target.value }), children: STATUSES.map((s) => /* @__PURE__ */ jsx("option", { children: s }, s)) }),
      /* @__PURE__ */ jsx("label", { className: "label mt-3", htmlFor: "ln", children: "Internal notes" }),
      /* @__PURE__ */ jsx("textarea", { id: "ln", rows: "4", className: "input", value: lead.notes || "", onChange: (e) => setLead({ ...lead, notes: e.target.value }) }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 flex justify-between", children: [
        /* @__PURE__ */ jsx("button", { className: "abtn-light text-red-700", onClick: () => remove(lead._id), children: "Delete" }),
        /* @__PURE__ */ jsx("button", { className: "abtn-dark", onClick: save, children: "Save changes" })
      ] })
    ] })
  ] });
}
function SiteHealth() {
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async () => {
    setBusy(true);
    setError("");
    try {
      setReport((await api.get("/seo/health")).data);
    } catch (e) {
      setError(errorText(e));
    }
    setBusy(false);
  };
  const bad = (report == null ? void 0 : report.pages.filter((p) => p.issues.length)) || [];
  return /* @__PURE__ */ jsxs("section", { className: "acard mt-5", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsx("h2", { className: "text-lg font-bold", children: "Site SEO health" }),
      /* @__PURE__ */ jsx("button", { type: "button", className: "abtn-dark", onClick: run, disabled: busy, children: busy ? "Checking…" : "Check all pages" })
    ] }),
    error && /* @__PURE__ */ jsx("p", { className: "err", role: "alert", children: error }),
    report && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("p", { className: "mt-3 text-sm", children: [
        "Public address: ",
        /* @__PURE__ */ jsx("b", { children: report.domain }),
        ". ",
        report.pages.length,
        " published pages checked, ",
        bad.length,
        " with something to review."
      ] }),
      report.warnings.length > 0 && /* @__PURE__ */ jsx("ul", { className: "mt-3 list-disc pl-5 text-sm text-orange-700", children: report.warnings.map((w) => /* @__PURE__ */ jsx("li", { children: w }, w)) }),
      bad.length > 0 && /* @__PURE__ */ jsx("div", { className: "mt-4 overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left text-sm", children: [
        /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { className: "bg-paper", children: [
          /* @__PURE__ */ jsx("th", { className: "p-2", children: "Page" }),
          /* @__PURE__ */ jsx("th", { className: "p-2", children: "Title" }),
          /* @__PURE__ */ jsx("th", { className: "p-2", children: "To review" })
        ] }) }),
        /* @__PURE__ */ jsx("tbody", { children: bad.map((p) => /* @__PURE__ */ jsxs("tr", { className: "border-t border-forest/5", children: [
          /* @__PURE__ */ jsx("td", { className: "p-2", children: /* @__PURE__ */ jsx("a", { className: "underline", href: p.path, target: "_blank", rel: "noopener noreferrer", children: p.path }) }),
          /* @__PURE__ */ jsx("td", { className: "p-2", children: p.title }),
          /* @__PURE__ */ jsx("td", { className: "p-2", children: p.issues.join(", ") })
        ] }, p.path)) })
      ] }) })
    ] })
  ] });
}
const f = (name, label, extra = {}) => ({ name, label, ...extra });
const links = [["label", "Label"], ["url", "URL (/page or https://…)"]];
const titled = [["title", "Title"], ["description", "Description", "textarea"]];
const SETTINGS = {
  general: ["General Settings", "settings", [f("siteName", "Website name", { half: true }), f("tagline", "Tagline", { half: true }), f("logo", "Logo", { type: "image", half: true }), f("favicon", "Favicon", { type: "image", half: true }), f("email", "Email address", { half: true }), f("phone", "Phone", { half: true }), f("whatsapp", "WhatsApp number", { half: true, help: "With country code, e.g. 91XXXXXXXXXX" }), f("businessHours", "Business hours", { half: true }), f("address", "Address", { type: "textarea" })]],
  social: ["Social Links", "settings", ["instagram", "linkedin", "x", "facebook", "youtube"].map((n) => f(`social.${n}`, `${n[0].toUpperCase()}${n.slice(1)} URL`, { half: true }))],
  footer: ["Footer Settings", "settings", [f("footerAbout", "Footer description", { type: "textarea" }), f("copyright", "Copyright line"), f("footerLinks", "Extra footer links", { type: "repeater", columns: links })]],
  navigation: ["Navigation Menu", "navigation", [f("items", "Menu items", { type: "repeater", columns: [...links, ["enabled", "Visible", "checkbox"]] }), f("ctaLabel", "Button label", { half: true }), f("ctaUrl", "Button link", { half: true })]],
  seo: ["Global SEO Settings", "seo", [
    f("websiteName", "Website name", { half: true }),
    f("canonicalDomain", "Canonical domain", { half: true, help: "e.g. https://justscale.in" }),
    f("defaultTitle", "Default SEO title"),
    f("titleTemplate", "SEO title template", { help: "%s is replaced by the page name." }),
    f("defaultDescription", "Default meta description", { type: "textarea" }),
    f("defaultImage", "Default social sharing image", { type: "image" }),
    f("googleVerification", "Google Search Console verification code", { half: true }),
    f("bingVerification", "Bing Webmaster verification code", { half: true }),
    f("googleHtmlFile", "Google verification HTML file name", { half: true, help: "e.g. google1234abcd.html (only for the HTML file method)" }),
    f("ga4Id", "GA4 measurement ID", { half: true }),
    f("gtmId", "Google Tag Manager ID", { half: true, help: "Do not also configure the same GA4 tag inside GTM." }),
    f("orgName", "Organization name", { half: true }),
    f("orgLogo", "Organization logo", { type: "image", half: true }),
    f("orgDescription", "Organization description", { type: "textarea" }),
    f("orgEmail", "Business email", { half: true }),
    f("orgPhone", "Business phone", { half: true }),
    f("orgAddress", "Business address", { help: "Only a real address. Adding one turns on local business structured data." }),
    f("areaServed", "Areas served", { help: "Comma separated, e.g. Gujarat, India" }),
    f("socialProfiles", "Social media profile URLs", { type: "list" }),
    f("indexSite", "Default indexing", { type: "checkbox", hint: "Allow search engines to index the site", half: true }),
    f("language", "Default language code", { half: true })
  ]]
};
function SettingsPage({ kind }) {
  const [title, endpoint, fields] = SETTINGS[kind];
  const { toast } = useUI();
  const { data, error, reload } = useLoad(() => api.get(`/${endpoint}`), [kind]);
  const { control, handleSubmit, reset, formState: { isSubmitting } } = useForm();
  useEffect(() => {
    if (data) reset(data.item);
  }, [data, reset]);
  const save = async (values) => {
    try {
      if (values.socialProfiles) values.socialProfiles = values.socialProfiles.map((x) => x.trim()).filter(Boolean);
      for (const k of ["footerLinks", "items"]) if (values[k]) values[k] = values[k].filter((r) => r.label && r.url);
      await api.put(`/${endpoint}`, values);
      toast("Settings saved");
      reload();
    } catch (e) {
      toast(errorText(e), "error");
    }
  };
  if (error) return /* @__PURE__ */ jsx(LoadError, { error, reload });
  if (!data) return /* @__PURE__ */ jsx(Skeleton, {});
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("form", { onSubmit: handleSubmit(save), children: [
      /* @__PURE__ */ jsx(Title, { text: title, children: /* @__PURE__ */ jsx("button", { className: "abtn-dark", disabled: isSubmitting, children: isSubmitting ? "Saving…" : "Save changes" }) }),
      /* @__PURE__ */ jsx("div", { className: "acard grid gap-4 md:grid-cols-2", children: fields.map((fd) => /* @__PURE__ */ jsx(Controller, { name: fd.name, control, render: ({ field }) => /* @__PURE__ */ jsx(Field, { field: fd, value: field.value, onChange: field.onChange }) }, fd.name)) })
    ] }),
    kind === "seo" && /* @__PURE__ */ jsx(SiteHealth, {})
  ] });
}
const PAGE_FIELDS = {
  home: [
    f("hero.label", "Hero label"),
    f("hero.headline1", "Headline line 1", { half: true }),
    f("hero.headline2", "Headline line 2", { half: true }),
    f("hero.highlight", "Words to highlight", { help: "Comma separated" }),
    f("hero.description", "Hero description", { type: "textarea" }),
    f("hero.primaryLabel", "Primary button text", { half: true }),
    f("hero.primaryUrl", "Primary button link", { half: true }),
    f("hero.secondaryLabel", "Second button text", { half: true }),
    f("hero.secondaryUrl", "Second button link", { half: true }),
    f("banner.enabled", "Homepage banner", { type: "checkbox", hint: "Show banner", half: true }),
    f("banner.text", "Banner text", { half: true }),
    f("banner.url", "Banner link"),
    f("sections", "Homepage sections (order and visibility)", { type: "repeater", fixed: true, columns: [["key", "Section", "readonly"], ["enabled", "Visible", "checkbox"]] }),
    f("servicesHeading", "Services heading", { half: true }),
    f("servicesIntro", "Services intro", { half: true }),
    f("why.heading", "Why Choose Us heading"),
    f("why.items", "Why Choose Us cards", { type: "repeater", columns: [["icon", "Icon", "icon"], ...titled] }),
    f("projectsHeading", "Projects heading"),
    f("process.heading", "Process heading"),
    f("process.steps", "Process steps", { type: "repeater", columns: [["icon", "Icon", "icon"], ...titled] }),
    f("faqs", "Homepage FAQs", { type: "repeater", columns: [["question", "Question"], ["answer", "Answer", "textarea"]] })
  ],
  cta: [f("heading", "Heading"), f("description", "Description", { type: "textarea" }), f("buttonLabel", "Button text", { half: true }), f("buttonUrl", "Button link", { half: true })],
  about: [f("heading", "Heading"), f("description", "Description", { type: "textarea" }), f("intro", "Brand introduction", { type: "richtext" }), f("mission", "Mission", { type: "textarea", half: true }), f("vision", "Vision", { type: "textarea", half: true }), f("values", "Core values", { type: "repeater", columns: titled }), f("skills", "Skills and expertise", { type: "list", half: true }), f("tools", "Tools used", { type: "list", half: true }), f("approach", "Professional approach", { type: "richtext" })],
  legal: [f("heading", "Heading"), f("content", "Content", { type: "richtext" })],
  simple: [f("heading", "Heading"), f("description", "Introduction", { type: "textarea" })]
};
const faqField = f("faqs", "FAQs", { type: "repeater", columns: [["question", "Question"], ["answer", "Answer", "textarea"]] });
const fieldsFor = (key) => PAGE_FIELDS[key] || (["privacy-policy", "terms-and-conditions"].includes(key) ? PAGE_FIELDS.legal : [...PAGE_FIELDS.simple, ...key === "free-seo-audit" ? [f("points", "What visitors get", { type: "list" })] : [], faqField]);
const PATHS = { home: "/" };
const get = (o, path) => path.split(".").reduce((a, k) => a == null ? void 0 : a[k], o);
const set = (o, path, v) => {
  const [k, ...rest] = path.split(".");
  return { ...o, [k]: rest.length ? set((o == null ? void 0 : o[k]) || {}, rest.join("."), v) : v };
};
function PageEditor({ page }) {
  var _a;
  const { toast } = useUI();
  const [data, setData] = useState(page.data || {});
  const [seo, setSeo] = useState(page.seo || {});
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      let clean = data;
      for (const fd of fieldsFor(page.key)) {
        const v = get(clean, fd.name);
        if (fd.type === "list" && v) clean = set(clean, fd.name, v.map((x) => x.trim()).filter(Boolean));
        if (fd.type === "repeater" && v && !fd.fixed) clean = set(clean, fd.name, v.filter((r) => r.title || r.question));
      }
      await api.put(`/pages/${page.key}`, { data: clean, seo });
      toast("Page saved");
    } catch (e) {
      toast(errorText(e), "error");
    }
    setBusy(false);
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("div", { className: "acard grid gap-4 md:grid-cols-2", children: fieldsFor(page.key).map((fd) => /* @__PURE__ */ jsx(Field, { field: fd, value: get(data, fd.name), onChange: (v) => setData((d) => set(d, fd.name, v)) }, fd.name)) }),
    page.key !== "cta" && /* @__PURE__ */ jsx(SeoPanel, { seo, onChange: setSeo, path: PATHS[page.key] || `/${page.key}`, fallbackTitle: data.heading || "Home", fallbackDescription: data.description || ((_a = data.hero) == null ? void 0 : _a.description) || "", html: data.content || [data.intro, data.approach].join(""), id: page._id }),
    /* @__PURE__ */ jsx("div", { className: "mt-4 text-right", children: /* @__PURE__ */ jsx("button", { className: "abtn-dark", onClick: save, disabled: busy, children: busy ? "Saving…" : "Save page" }) })
  ] });
}
function ContentPage() {
  var _a;
  const [key, setKey] = useState("home");
  const { data, error, reload } = useLoad(() => api.get(`/pages/${key}`), [key]);
  const list = useLoad(() => api.get("/pages"), []);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Title, { text: "Website Content", children: /* @__PURE__ */ jsx("select", { className: "input", "aria-label": "Choose page", value: key, onChange: (e) => setKey(e.target.value), children: (_a = list.data) == null ? void 0 : _a.items.map((p) => /* @__PURE__ */ jsx("option", { value: p.key, children: p.name }, p.key)) }) }),
    /* @__PURE__ */ jsx("p", { className: "mb-3 text-sm text-ink/60", children: "Testimonials, services and projects are managed in their own sections." }),
    error ? /* @__PURE__ */ jsx(LoadError, { error, reload }) : (data == null ? void 0 : data.item.key) === key ? /* @__PURE__ */ jsx(PageEditor, { page: data.item }, key) : /* @__PURE__ */ jsx(Skeleton, {})
  ] });
}
function Form({ title, fields, onSubmit, button, values }) {
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm({ defaultValues: values });
  return /* @__PURE__ */ jsxs("form", { className: "acard space-y-3", onSubmit: handleSubmit(async (v) => {
    if (await onSubmit(v)) reset(values ? v : {});
  }), children: [
    /* @__PURE__ */ jsx("h2", { className: "font-bold", children: title }),
    fields.map(([name, label, type = "text"]) => /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("label", { className: "label", htmlFor: `${title}-${name}`, children: label }),
      type === "role" ? /* @__PURE__ */ jsxs("select", { id: `${title}-${name}`, className: "input", ...register(name), children: [
        /* @__PURE__ */ jsx("option", { value: "editor", children: "Editor (content only)" }),
        /* @__PURE__ */ jsx("option", { value: "superadmin", children: "Super admin" })
      ] }) : /* @__PURE__ */ jsx("input", { id: `${title}-${name}`, type, className: "input", autoComplete: type === "password" ? "new-password" : void 0, ...register(name) })
    ] }, name)),
    /* @__PURE__ */ jsx("button", { className: "abtn-dark", disabled: isSubmitting, children: button })
  ] });
}
function Profile({ admin, setAdmin }) {
  var _a;
  const { toast, confirm } = useUI();
  const boss = admin.role === "superadmin";
  const team = useLoad(() => boss ? api.get("/admins") : Promise.resolve({ data: { items: [] } }), [boss]);
  const run = async (fn, ok) => {
    try {
      const r = await fn();
      toast(ok);
      return r || true;
    } catch (e) {
      toast(errorText(e), "error");
      return false;
    }
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Title, { text: "Admin Profile" }),
    /* @__PURE__ */ jsxs("p", { className: "mb-3 text-sm text-ink/60", children: [
      "Role: ",
      /* @__PURE__ */ jsx("b", { children: admin.role })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "grid gap-5 lg:grid-cols-2", children: [
      /* @__PURE__ */ jsx(Form, { title: "Profile", button: "Save profile", values: { name: admin.name, email: admin.email, currentPassword: "" }, fields: [["name", "Name"], ["email", "Email", "email"], ["currentPassword", "Current password (only to change email)", "password"]], onSubmit: (v) => run(async () => setAdmin((await api.put("/auth/profile", v)).data.admin), "Profile updated") }),
      /* @__PURE__ */ jsx(Form, { title: "Change password", button: "Change password", fields: [["currentPassword", "Current password", "password"], ["newPassword", "New password (10+ characters, letters and numbers)", "password"]], onSubmit: (v) => run(() => api.put("/auth/password", v), "Password changed") }),
      boss && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Form, { title: "Add team member", button: "Create account", fields: [["name", "Name"], ["email", "Email", "email"], ["password", "Temporary password", "password"], ["role", "Role", "role"]], onSubmit: (v) => run(async () => {
          await api.post("/admins", v);
          team.reload();
        }, "Account created") }),
        /* @__PURE__ */ jsxs("section", { className: "acard", children: [
          /* @__PURE__ */ jsx("h2", { className: "mb-3 font-bold", children: "Team" }),
          /* @__PURE__ */ jsx("ul", { className: "space-y-2 text-sm", children: (_a = team.data) == null ? void 0 : _a.items.map((a) => /* @__PURE__ */ jsxs("li", { className: "flex items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsxs("span", { children: [
              a.name,
              " · ",
              a.email,
              " · ",
              a.role
            ] }),
            a._id !== admin._id && /* @__PURE__ */ jsx("button", { className: "text-red-700 underline", onClick: async () => {
              if (await confirm(`Remove ${a.email}?`)) run(async () => {
                await api.delete(`/admins/${a._id}`);
                team.reload();
              }, "Removed");
            }, children: "Remove" })
          ] }, a._id)) })
        ] })
      ] })
    ] })
  ] });
}
const Stat = ({ label, value }) => /* @__PURE__ */ jsxs("div", { className: "acard", children: [
  /* @__PURE__ */ jsx("p", { className: "text-sm text-ink/60", children: label }),
  /* @__PURE__ */ jsx("p", { className: "font-display text-2xl font-extrabold text-forest", children: value })
] });
const Table = ({ title, head, rows }) => /* @__PURE__ */ jsxs("section", { className: "acard overflow-x-auto", children: [
  /* @__PURE__ */ jsx("h2", { className: "mb-2 font-bold", children: title }),
  rows.length ? /* @__PURE__ */ jsxs("table", { className: "w-full text-left text-sm", children: [
    /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { children: head.map((h) => /* @__PURE__ */ jsx("th", { className: "py-1 pr-3", children: h }, h)) }) }),
    /* @__PURE__ */ jsx("tbody", { children: rows.map((r) => /* @__PURE__ */ jsx("tr", { className: "border-t border-forest/5", children: r.map((c, i) => /* @__PURE__ */ jsx("td", { className: "max-w-[16rem] truncate py-1.5 pr-3", children: c }, i)) }, r[0])) })
  ] }) : /* @__PURE__ */ jsx("p", { className: "text-sm text-ink/50", children: "No data for this period." })
] });
function Analytics() {
  const { data, error, reload } = useLoad(() => api.get("/analytics"), []);
  if (error) return /* @__PURE__ */ jsx(LoadError, { error, reload });
  if (!data) return /* @__PURE__ */ jsx(Skeleton, {});
  const { status: status2, ga4, search, errors = [] } = data;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Title, { text: "Website Analytics" }),
    errors.map((e) => /* @__PURE__ */ jsx("p", { className: "mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800", children: e }, e)),
    (!status2.ga4 || !status2.searchConsole) && /* @__PURE__ */ jsxs("section", { className: "acard mb-5", children: [
      /* @__PURE__ */ jsx("h2", { className: "font-bold", children: "Connect your data" }),
      /* @__PURE__ */ jsxs("p", { className: "mt-1 text-sm", children: [
        "Google Analytics 4: ",
        /* @__PURE__ */ jsx("b", { children: status2.ga4 ? "Connected" : "Not connected" }),
        " · Search Console: ",
        /* @__PURE__ */ jsx("b", { children: status2.searchConsole ? "Connected" : "Not connected" })
      ] }),
      /* @__PURE__ */ jsxs("ol", { className: "mt-3 list-decimal space-y-1 pl-5 text-sm", children: [
        /* @__PURE__ */ jsx("li", { children: "In Google Cloud, enable the “Google Analytics Data API” and “Google Search Console API”." }),
        /* @__PURE__ */ jsx("li", { children: "Create a service account and download its JSON key." }),
        /* @__PURE__ */ jsx("li", { children: "Add the service account email as a Viewer on your GA4 property and as a user in Search Console." }),
        /* @__PURE__ */ jsxs("li", { children: [
          "On the server set ",
          /* @__PURE__ */ jsx("code", { children: "GOOGLE_SERVICE_ACCOUNT_JSON" }),
          " (base64 of the key file), ",
          /* @__PURE__ */ jsx("code", { children: "GA4_PROPERTY_ID" }),
          " and ",
          /* @__PURE__ */ jsx("code", { children: "GSC_SITE_URL" }),
          ", then restart."
        ] })
      ] }),
      status2.serviceAccountEmail && /* @__PURE__ */ jsxs("p", { className: "mt-2 text-sm", children: [
        "Service account: ",
        /* @__PURE__ */ jsx("b", { children: status2.serviceAccountEmail })
      ] })
    ] }),
    data.range && /* @__PURE__ */ jsxs("p", { className: "mb-3 text-sm text-ink/60", children: [
      data.range.from,
      " to ",
      data.range.to
    ] }),
    ga4 && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-3 gap-3", children: [
        /* @__PURE__ */ jsx(Stat, { label: "Visitors", value: ga4.visitors }),
        /* @__PURE__ */ jsx(Stat, { label: "Sessions", value: ga4.sessions }),
        /* @__PURE__ */ jsx(Stat, { label: "Organic sessions", value: ga4.organic })
      ] }),
      /* @__PURE__ */ jsx("section", { className: "acard my-4 h-64", children: /* @__PURE__ */ jsx(ResponsiveContainer, { children: /* @__PURE__ */ jsxs(LineChart, { data: ga4.daily, children: [
        /* @__PURE__ */ jsx(XAxis, { dataKey: "date", fontSize: 10 }),
        /* @__PURE__ */ jsx(YAxis, { fontSize: 10, width: 36 }),
        /* @__PURE__ */ jsx(Tooltip, {}),
        /* @__PURE__ */ jsx(Line, { dataKey: "visitors", stroke: "#173D2B", strokeWidth: 2, dot: false })
      ] }) }) }),
      /* @__PURE__ */ jsxs("div", { className: "grid gap-4 lg:grid-cols-2", children: [
        /* @__PURE__ */ jsx(Table, { title: "Top landing pages", head: ["Page", "Sessions"], rows: ga4.landingPages.map((p) => [p.page, p.sessions]) }),
        /* @__PURE__ */ jsx(Table, { title: "Device breakdown", head: ["Device", "Users"], rows: ga4.devices.map((d) => [d.device, d.users]) })
      ] })
    ] }),
    search && /* @__PURE__ */ jsxs("div", { className: "mt-4 space-y-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-3 md:grid-cols-4", children: [
        /* @__PURE__ */ jsx(Stat, { label: "Search clicks", value: search.totals.clicks }),
        /* @__PURE__ */ jsx(Stat, { label: "Impressions", value: search.totals.impressions }),
        /* @__PURE__ */ jsx(Stat, { label: "Click-through rate", value: `${(search.totals.ctr * 100).toFixed(1)}%` }),
        /* @__PURE__ */ jsx(Stat, { label: "Average position", value: search.totals.position.toFixed(1) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid gap-4 lg:grid-cols-2", children: [
        /* @__PURE__ */ jsx(Table, { title: "Top search queries", head: ["Query", "Clicks", "Impressions"], rows: search.queries.map((r) => [r.key, r.clicks, r.impressions]) }),
        /* @__PURE__ */ jsx(Table, { title: "Top pages in search", head: ["Page", "Clicks", "Impressions"], rows: search.pages.map((r) => [r.key, r.clicks, r.impressions]) })
      ] })
    ] })
  ] });
}
function AdminApp() {
  const [admin, setAdmin] = useState(void 0);
  const [notes, setNotes] = useState({ unread: 0, items: [] });
  const { pathname } = useLocation();
  const boss = (admin == null ? void 0 : admin.role) === "superadmin";
  useEffect(() => {
    document.title = "JustScale Admin";
    document.head.querySelectorAll("[data-seo]").forEach((el) => el.remove());
    api.get("/auth/me").then((r) => setAdmin(r.data.admin)).catch(() => setAdmin(null));
    const id = api.interceptors.response.use((r) => r, (e) => {
      var _a;
      if (((_a = e.response) == null ? void 0 : _a.status) === 401 && !e.config.url.startsWith("/auth/")) setAdmin(null);
      return Promise.reject(e);
    });
    return () => api.interceptors.response.eject(id);
  }, []);
  const refresh = useCallback(() => {
    api.get("/dashboard").then((r) => setNotes({ unread: boss ? r.data.unread : 0, items: boss ? r.data.notifications : [] })).catch(() => {
    });
  }, [boss]);
  useEffect(() => {
    if (!admin) return void 0;
    refresh();
    const t2 = setInterval(refresh, 6e4);
    return () => clearInterval(t2);
  }, [admin, pathname, refresh]);
  if (admin === void 0) return /* @__PURE__ */ jsx("p", { className: "p-10 text-sm", role: "status", children: "Loading…" });
  const logout = async () => {
    await api.post("/auth/logout").catch(() => {
    });
    setAdmin(null);
  };
  const only = (el) => boss ? el : /* @__PURE__ */ jsx(Navigate, { to: "/admin/dashboard", replace: true });
  return /* @__PURE__ */ jsx(UIProvider, { children: /* @__PURE__ */ jsxs(Routes, { children: [
    /* @__PURE__ */ jsx(Route, { path: "/admin/login", element: admin ? /* @__PURE__ */ jsx(Navigate, { to: "/admin/dashboard", replace: true }) : /* @__PURE__ */ jsx(Login, { setAdmin }) }),
    /* @__PURE__ */ jsx(Route, { path: "/admin/forgot-password", element: /* @__PURE__ */ jsx(Forgot, {}) }),
    /* @__PURE__ */ jsx(Route, { path: "/admin/reset-password", element: /* @__PURE__ */ jsx(Reset, {}) }),
    /* @__PURE__ */ jsx(Route, { path: "/admin/*", element: !admin ? /* @__PURE__ */ jsx(Navigate, { to: "/admin/login", replace: true }) : /* @__PURE__ */ jsx(Layout, { admin, onLogout: logout, notes, children: /* @__PURE__ */ jsxs(Routes, { children: [
      /* @__PURE__ */ jsx(Route, { path: "dashboard", element: /* @__PURE__ */ jsx(Dashboard, {}) }),
      Object.keys(RESOURCES).flatMap((name) => {
        const guard = (el) => name === "redirects" ? only(el) : el;
        return [/* @__PURE__ */ jsx(Route, { path: name, element: guard(/* @__PURE__ */ jsx(ResourceList, { name }, name)) }, name), /* @__PURE__ */ jsx(Route, { path: `${name}/:id`, element: guard(/* @__PURE__ */ jsx(ResourceForm, { name }, name)) }, `${name}-id`)];
      }),
      /* @__PURE__ */ jsx(Route, { path: "inquiries", element: only(/* @__PURE__ */ jsx(Leads, { base: "contact", title: "Contact Inquiries", onRead: refresh }, "c")) }),
      /* @__PURE__ */ jsx(Route, { path: "audits", element: only(/* @__PURE__ */ jsx(Leads, { base: "audit-requests", title: "SEO Audit Requests", onRead: refresh }, "a")) }),
      /* @__PURE__ */ jsx(Route, { path: "media", element: /* @__PURE__ */ jsx(MediaPage, {}) }),
      /* @__PURE__ */ jsx(Route, { path: "content", element: /* @__PURE__ */ jsx(ContentPage, {}) }),
      ["seo", "navigation", "footer", "social"].map((k) => /* @__PURE__ */ jsx(Route, { path: k, element: only(/* @__PURE__ */ jsx(SettingsPage, { kind: k }, k)) }, k)),
      /* @__PURE__ */ jsx(Route, { path: "settings", element: only(/* @__PURE__ */ jsx(SettingsPage, { kind: "general" }, "general")) }),
      /* @__PURE__ */ jsx(Route, { path: "analytics", element: only(/* @__PURE__ */ jsx(Analytics, {})) }),
      /* @__PURE__ */ jsx(Route, { path: "profile", element: /* @__PURE__ */ jsx(Profile, { admin, setAdmin }) }),
      /* @__PURE__ */ jsx(Route, { path: "*", element: /* @__PURE__ */ jsx(Navigate, { to: "/admin/dashboard", replace: true }) })
    ] }) }) }),
    /* @__PURE__ */ jsx(Route, { path: "*", element: /* @__PURE__ */ jsx(Navigate, { to: "/admin/login", replace: true }) })
  ] }) });
}
export {
  AdminApp as default
};
