"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { waLink } from "@/lib/enquiry";
import { categoryLabel } from "@/lib/categoryGroups";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Catalogue" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function CatalogueSearch({ id, onSelect }) {
  return <form action="/products" method="get" role="search" aria-label="Search catalogue" onSubmit={onSelect} className="mb-5 border-b border-slate-100 pb-4">
    <label htmlFor={id} className="mb-2 block text-sm font-semibold text-ink-900">Search products</label>
    <div className="flex gap-2">
      <input id={id} name="q" type="search" placeholder="Product name, model or SKU" className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-ink-900 focus-visible:outline-2 focus-visible:outline-brand-600" />
      <button type="submit" className="rounded-md bg-brand-700 px-4 py-2 text-sm font-semibold text-white">Search</button>
    </div>
  </form>;
}

function CatalogueLinks({ groups, onSelect }) {
  return groups.map((group) => (
    <section key={group.name}>
      <h2 className="mb-2 text-sm font-bold text-brand-700">{group.name}</h2>
      <ul className="space-y-1">
        {group.categories.map((category) => (
          <li key={category}>
            <Link
              href={`/products?category=${encodeURIComponent(category)}`}
              onClick={onSelect}
              className="block rounded-md px-2 py-1.5 text-sm text-ink-800 transition hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-brand-600"
            >
              {categoryLabel(category)}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  ));
}

export default function Header({ settings, categoryGroups = [] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const headerRef = useRef(null);
  const [currentPageUrl, setCurrentPageUrl] = useState("https://www.networxhub.com" + pathname);
  useEffect(() => {
    setCurrentPageUrl("https://www.networxhub.com" + window.location.pathname + window.location.search);
  }, [pathname]);
  // Google website translation proxies cannot reliably follow Next.js RSC
  // transitions. Navigate public links through full translated documents.
  useEffect(() => {
    if (!window.location.hostname.endsWith(".translate.goog")) return;
    const translatedUrl = (value) => {
      const url = new URL(value, window.location.href);
      if (!["www.networxhub.com", "networxhub.com", window.location.hostname].includes(url.hostname)) return null;
      if (/^\/(api|admin-networkhub)(\/|$)/.test(url.pathname)) return null;
      ["_x_tr_sl", "_x_tr_tl", "_x_tr_hl", "_x_tr_pto", "_x_tr_hist"].forEach(key => url.searchParams.delete(key));
      const original = "https://www.networxhub.com" + url.pathname + url.search + url.hash;
      return "https://translate.google.com/translate?sl=en&tl=fr&hl=fr&u=" + encodeURIComponent(original);
    };
    const navigate = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.("a[href]");
      if (!link || link.closest('[aria-label="Website language"]') || link.getAttribute("href")?.startsWith("#") || link.hasAttribute("download") || link.target === "_blank") return;
      const destination = translatedUrl(link.href);
      if (!destination) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      window.location.assign(destination);
    };
    document.addEventListener("click", navigate, true);
    return () => document.removeEventListener("click", navigate, true);
  }, []);

  const frenchTranslationUrl = "https://translate.google.com/translate?sl=en&tl=fr&hl=fr&u=" + encodeURIComponent(currentPageUrl);

  useEffect(() => {
    if (!catalogueOpen) return;
    const closeOutside = (event) => {
      if (!headerRef.current?.contains(event.target)) setCatalogueOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [catalogueOpen]);

  const selectCategory = () => {
    setCatalogueOpen(false);
    setOpen(false);
  };
  const closeOnEscape = (event) => {
    if (event.key !== "Escape") return;
    setCatalogueOpen(false);
    event.currentTarget.querySelector("button")?.focus();
  };

  // Close the mobile menu whenever the route changes. Adjusting state during
  // render (rather than in an effect) avoids the extra render-then-effect
  // pass — see https://react.dev/learn/you-might-not-need-an-effect
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
    setCatalogueOpen(false);
  }

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="border-b border-slate-100 bg-slate-50">
        <nav aria-label="Website language" className="container-page flex min-h-9 flex-wrap items-center justify-end gap-3 py-1 text-sm">
          <span className="text-slate-600">Language / Langue</span>
          <a href={currentPageUrl} lang="en" className="font-semibold text-brand-700 underline underline-offset-4">English</a>
          <span aria-hidden="true" className="text-slate-300">|</span>
          <a href={frenchTranslationUrl} onClick={(event) => { event.currentTarget.href = "https://translate.google.com/translate?sl=en&tl=fr&hl=fr&u=" + encodeURIComponent("https://www.networxhub.com" + window.location.pathname + window.location.search); }} lang="fr" target="_blank" rel="noopener noreferrer" title="Traduction automatique avec Google Translate · opens in a new tab" className="font-semibold text-brand-700 underline underline-offset-4">Français</a>
          <span className="text-slate-500">Google Translate</span>
        </nav>
      </div>
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <Image
            src={settings.logoUrl}
            alt={settings.businessName}
            width={193}
            height={40}
            className="h-9 w-auto"
            priority
          />
        </Link>

        <nav aria-label="Main navigation" className="hidden md:flex md:items-center md:gap-1">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            if (link.href === "/products") return (
              <div
                key={link.href}
                className="flex h-16 items-center"
                onPointerEnter={(event) => { if (event.pointerType === "mouse") setCatalogueOpen(true); }}
                onPointerLeave={(event) => { if (event.pointerType === "mouse") setCatalogueOpen(false); }}
                onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setCatalogueOpen(false); }}
                onKeyDown={closeOnEscape}
              >
                <button
                  type="button"
                  aria-expanded={catalogueOpen}
                  aria-controls="desktop-catalogue"
                  onClick={() => setCatalogueOpen((value) => !value)}
                  className={`flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium hover:text-brand-700 ${pathname.startsWith("/products") ? "text-brand-700" : "text-ink-800"}`}
                >
                  Catalogue
                </button>
                <div id="desktop-catalogue" hidden={!catalogueOpen} className="absolute inset-x-4 top-full mx-auto max-w-6xl pt-2">
                  <div className="max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
                    <CatalogueSearch id="desktop-product-search" onSelect={selectCategory} />
                    <div className="mb-5 flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                      <p className="font-bold text-ink-900">Browse by category</p>
                      <Link href="/products" onClick={selectCategory} className="text-sm font-semibold text-brand-700 underline underline-offset-4">Product search &amp; all products</Link>
                    </div>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4">
                      <CatalogueLinks groups={categoryGroups} onSelect={selectCategory} />
                    </div>
                  </div>
                </div>
              </div>
            );
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "text-brand-700"
                    : "text-ink-800 hover:text-brand-700"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:block">
          <a
            className="btn-whatsapp btn-sm"
            href={waLink(settings)}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp Us
          </a>
        </div>

        <button
          type="button"
          onClick={() => { setOpen((v) => !v); setCatalogueOpen(false); }}
          aria-label="Toggle menu"
          aria-expanded={open}
          className="inline-flex items-center justify-center rounded-md p-2 text-ink-800 hover:bg-slate-100 md:hidden"
        >
          {open ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5" />
            </svg>
          )}
        </button>
      </div>

      {open && (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-slate-200 md:hidden">
          <nav aria-label="Mobile navigation" className="container-page flex flex-col gap-1 py-3">
            {NAV_LINKS.map((link) => link.href === "/products" ? (
              <div key={link.href} onKeyDown={closeOnEscape}>
                <button type="button" aria-expanded={catalogueOpen} aria-controls="mobile-catalogue" onClick={() => setCatalogueOpen((value) => !value)} className="flex w-full items-center justify-between rounded-md px-3 py-2.5 text-base font-medium text-ink-800 hover:bg-slate-50">
                  Catalogue
                </button>
                <div id="mobile-catalogue" hidden={!catalogueOpen} className="max-h-[60dvh] overflow-y-auto border-l-2 border-brand-100 px-3 py-3">
                  <CatalogueSearch id="mobile-product-search" onSelect={selectCategory} />
                  <Link href="/products" onClick={selectCategory} className="mb-4 block text-sm font-semibold text-brand-700 underline underline-offset-4">Product search &amp; all products</Link>
                  <div className="grid gap-5 sm:grid-cols-2"><CatalogueLinks groups={categoryGroups} onSelect={selectCategory} /></div>
                </div>
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                onClick={selectCategory}
                className={`rounded-md px-3 py-2.5 text-base font-medium ${
                  pathname === link.href
                    ? "bg-brand-50 text-brand-700"
                    : "text-ink-800 hover:bg-slate-50"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <a
              className="btn-whatsapp mt-2 justify-center"
              href={waLink(settings)}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp Us
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
