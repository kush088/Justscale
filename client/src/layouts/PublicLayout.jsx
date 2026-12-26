import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  Mail,
  Phone,
  MapPin,
  MessageCircle
} from 'lucide-react';

import { SocialIcon } from '../components/Icon.jsx';
import { SmartLink } from '../components/ui.jsx';

// WhatsApp URL
export const whatsappUrl = (n) =>
  `https://wa.me/${String(n || '').replace(/\D/g, '')}`;

// Logo Component
export const Logo = ({ settings = {} }) => (
  settings?.logo ? (
    <img
      src={settings.logo}
      alt={settings.siteName || 'JustScale'}
      className="h-9 w-auto"
    />
  ) : (
    <span className="flex items-center gap-2 font-display text-xl font-extrabold text-forest">
      <img
        src="/favicon.svg"
        alt=""
        width="32"
        height="32"
      />
      {settings?.siteName || 'JustScale'}
    </span>
  )
);

export default function PublicLayout({ global, children }) {
  // Safe default values
  const settings = global?.settings || {};
  const navigation = global?.navigation || {};

  const services = Array.isArray(global?.services)
    ? global.services
    : [];

  const footerLinks = Array.isArray(settings.footerLinks)
    ? settings.footerLinks
    : [];

  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Safe navigation
  const items = (
    Array.isArray(navigation.items)
      ? navigation.items
      : []
  ).filter((i) => i && i.enabled !== false);

  // Safe social links
  const socials = Object.entries(settings.social || {})
    .filter(([, url]) =>
      /^https?:\/\//.test(url || '')
    );

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-lg bg-forest p-3 text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>

      {/* Header */}
      <header className="fixed inset-x-0 top-3 z-50">
        <div className="wrap">
          <nav
            aria-label="Main"
            className="rounded-2xl border border-forest/5 bg-white/95 px-4 py-3 shadow-soft backdrop-blur"
          >
            <div className="flex items-center justify-between gap-4">

              <Link to="/" aria-label="JustScale home">
                <Logo settings={settings} />
              </Link>

              {/* Desktop Navigation */}
              <ul className="hidden items-center gap-6 lg:flex">
                {items.map((i, index) => (
                  <li key={`${i.label}-${index}`}>
                    <NavLink
                      to={i.url}
                      end={i.url === '/'}
                      className={({ isActive }) =>
                        `text-sm font-medium hover:text-forest ${
                          isActive
                            ? 'text-forest underline decoration-brand decoration-4 underline-offset-8'
                            : 'text-ink/70'
                        }`
                      }
                    >
                      {i.label}
                    </NavLink>
                  </li>
                ))}
              </ul>

              {/* Desktop CTA */}
              {navigation.ctaLabel && navigation.ctaUrl && (
                <SmartLink
                  to={navigation.ctaUrl}
                  className="btn-dark hidden !py-2.5 lg:inline-flex"
                >
                  {navigation.ctaLabel}
                </SmartLink>
              )}

              {/* Mobile Menu Button */}
              <button
                className="rounded-lg p-2 lg:hidden"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? 'Close menu' : 'Open menu'}
              >
                {open ? <X /> : <Menu />}
              </button>
            </div>

            {/* Mobile Navigation */}
            <div
              id="mobile-menu"
              className={`grid transition-all duration-300 lg:hidden ${
                open
                  ? 'visible grid-rows-[1fr] pt-3'
                  : 'invisible grid-rows-[0fr]'
              }`}
            >
              <div className="flex flex-col gap-1 overflow-hidden">
                {items.map((i, index) => (
                  <NavLink
                    key={`${i.label}-${index}`}
                    to={i.url}
                    className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-mint"
                  >
                    {i.label}
                  </NavLink>
                ))}

                {navigation.ctaLabel && navigation.ctaUrl && (
                  <SmartLink
                    to={navigation.ctaUrl}
                    className="btn-dark mt-2"
                  >
                    {navigation.ctaLabel}
                  </SmartLink>
                )}
              </div>
            </div>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main id="main" className="min-h-screen">
        {children}
      </main>

      {/* Footer */}
      <footer className="mt-10 border-t border-forest/10 bg-paper pt-14">
        <div className="wrap grid gap-10 md:grid-cols-4">

          {/* Brand */}
          <div>
            <Logo settings={settings} />

            <p className="mt-3 text-sm font-semibold text-forest">
              {settings.tagline || 'From Search to Success.'}
            </p>

            <p className="mt-2 text-sm text-ink/70">
              {settings.footerAbout || ''}
            </p>
          </div>

          {/* Services */}
          <div>
            <h2 className="mb-3 text-sm font-bold">
              Services
            </h2>

            <ul className="space-y-2 text-sm text-ink/70">
              {services.slice(0, 6).map((s) => (
                <li key={s.slug}>
                  <Link
                    className="hover:text-forest"
                    to={`/services/${s.slug}`}
                  >
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h2 className="mb-3 text-sm font-bold">
              Company
            </h2>

            <ul className="space-y-2 text-sm text-ink/70">
              {[...items, ...footerLinks].map((i, index) => (
                <li key={`${i.label}-${index}`}>
                  <SmartLink
                    className="hover:text-forest"
                    to={i.url}
                  >
                    {i.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h2 className="mb-3 text-sm font-bold">
              Contact
            </h2>

            <ul className="space-y-2 text-sm text-ink/70">

              {settings.email && (
                <li>
                  <a
                    className="flex gap-2"
                    href={`mailto:${settings.email}`}
                  >
                    <Mail size={16} />
                    {settings.email}
                  </a>
                </li>
              )}

              {settings.phone && (
                <li>
                  <a
                    className="flex gap-2"
                    href={`tel:${settings.phone}`}
                  >
                    <Phone size={16} />
                    {settings.phone}
                  </a>
                </li>
              )}

              {settings.address && (
                <li className="flex gap-2">
                  <MapPin size={16} />
                  {settings.address}
                </li>
              )}

              <li>
                <Link className="underline" to="/contact">
                  Send us a message
                </Link>
              </li>
            </ul>

            {/* Social Links */}
            <div className="mt-4 flex gap-2">
              {socials.map(([name, url]) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className="rounded-full bg-mint p-2.5 text-forest hover:bg-brand"
                >
                  <SocialIcon name={name} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Copyright */}
        <p className="wrap mt-10 border-t border-forest/10 py-6 text-xs text-ink/60">
          © {new Date().getFullYear()} {settings.copyright || 'JustScale'}
        </p>
      </footer>

      {/* WhatsApp Button */}
      {settings.whatsapp && (
        <a
          href={whatsappUrl(settings.whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-5 right-5 z-40 rounded-full bg-forest p-4 text-brand shadow-soft transition hover:scale-110"
        >
          <MessageCircle />
        </a>
      )}
    </>
  );
}