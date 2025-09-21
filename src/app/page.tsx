"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";
import Hls from "hls.js";

/* ───────────────── Types (بدون logo) ───────────────── */
type TVChannel =
  | { id: string; name: string; type: "youtube"; embedUrl: string }
  | { id: string; name: string; type: "hls"; hlsUrl: string };

/* ─────────────── Layout consts ─────────── */
const HEADER_H = 64;
const FOOTER_H = 40;

/* ───────────── Main Component ──────────── */
export default function XpaydoLayout() {
  const [lang, setLang] = useState<"fa" | "en">("fa");
  const isRTL = lang === "fa";

  const [overlayOpen, setOverlayOpen] = useState(false);
  const [overlayTitle, setOverlayTitle] = useState("");
  const [query, setQuery] = useState("");
  const [activeDefault, setActiveDefault] = useState("tv");
  const [searchMode, setSearchMode] = useState<"normal" | "ai">("normal");

  const t = (fa: string, en: string) => (lang === "fa" ? fa : en);
  const mainHeight = `calc(100vh - ${HEADER_H}px - ${FOOTER_H}px)`;

  function openOverlay(title: string) {
    setOverlayTitle(title);
    setOverlayOpen(true);
  }

  function onSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    openOverlay(
      searchMode === "normal"
        ? `${t("نتایج جستجو برای", "Search results for")}: ${query}`
        : `${t("نتایج جستجو با هوش مصنوعی برای", "AI search results for")}: ${query}`
    );
  }

  const headerMenus = [
    { label: t("خرید از بازارها", "Markets"), items: ["Amazon", "eBay", "AliExpress"] },
    { label: t("خرید مد و برند", "Fashion & Brands"), items: ["Awin", "CJ", "Rakuten", "ShareASale"] },
    { label: t("خدمات سفر", "Travel Services"), items: ["Booking", "Expedia", "Skyscanner"] },
    { label: t("صرافی‌ها", "Exchanges"), items: [t("مبادله ارزها", "Fiat Exchange"), t("مبادله رمزارزها", "Crypto Exchange")] },
    { label: t("خرید اشتراک", "Subscriptions"), items: ["Udemy", "Coursera", "Spotify", "Netflix"] },
    { label: t("پشتیبانی", "Support"), items: [t("درباره ما", "About Us"), t("تماس با ما", "Contact Us"), t("راهنما", "Help")] },
  ];

  const freeServices = [
    {
      label: t("اخبار مهم", "Headlines"),
      items: [t("خبر مهم جهان", "World News"), t("خبر مهم خاورمیانه", "Middle East News"), t("خبر مهم عراق و اقلیم", "Iraq & Kurdistan News")],
    },
    { label: t("قیمت‌ها", "Prices"), items: [t("قیمت نفت برنت", "Brent Oil Price"), t("قیمت طلای جهانی", "Gold Price")] },
    {
      label: t("قیمت ارزها", "Currencies"),
      items: [t("قیمت یورو/دلار", "EUR/USD"), t("قیمت پوند/دلار", "GBP/USD"), t("قیمت دلار/دینار عراق", "USD/IQD"), t("قیمت ریال ایران/دینار عراق", "IRR/IQD"), t("قیمت لیر ترکی/دینار عراق", "TRY/IQD")],
    },
    { label: t("قیمت رمزارزها", "Crypto Prices"), items: ["BTC/USDT", "ETH/USDT", "USDT/USDT", "Arco/USDT"] },
    { label: t("خدمات رایگان", "Free Services"), items: [t("هوش مصنوعی", "AI"), t("ماشین حساب", "Calculator")] },
  ];
  const premiumServices = [
    { label: t("حساب کاربری", "Account"), items: [t("مشخصات", "Profile"), t("تائید مدارک", "Verification"), t("کیف پول", "Wallet")] },
    { label: t("فروشگاه آنلاین کالاها", "Online Stores"), items: ["Amazon", "eBay", "AliExpress"] },
    { label: t("فروشگاه مد و برندها", "Fashion & Brands"), items: ["Awin", "CJ", "Rakuten", "ShareASale"] },
    { label: t("فروشگاه آنلاین خدمات", "Online Services"), items: ["Booking", "Expedia", "Skyscanner"] },
    { label: t("فروشگاه برنامه و نرم‌افزارها", "Apps & Software"), items: ["Apple", "Google Play", "Envato"] },
    { label: t("فروشگاه محتوا و اشتراک‌ها", "Content & Subscriptions"), items: ["Udemy", "Coursera", "Spotify"] },
    { label: t("صرافی‌ها", "Exchanges"), items: [t("مبادله ارزها", "Fiat Exchange"), t("مبادله رمزارزها", "Crypto Exchange")] },
    { label: t("فروشگاه سرویس‌های هوش مصنوعی", "AI Services"), items: [t("خدمات مستقیم (اشتراک)", "Direct (Subscription)"), t("افیلیت با پلتفرم‌های AI", "Affiliate with AI platforms")] },
    { label: t("پیش‌فروش توکن Arco", "Arco Token Pre-Sale"), items: [] },
    { label: t("فروشگاه محصولات اختصاصی", "Exclusive Products"), items: [t("محصولات دیجیتال", "Digital Products"), t("محصولات برند اختصاصی", "Branded Products")] },
    { label: t("فروشگاه خدمات ترید", "Trading Services"), items: [t("سیستم کپی معاملات", "Copy Trading"), t("سیستم ارسال سیگنال", "Signal Service")] },
    { label: t("دانلود اپلیکیشن موبایل", "Mobile App"), items: [] },
    { label: "API", items: [] },
  ];
  const columns = isRTL ? ["free", "main", "premium"] : ["premium", "main", "free"];

  const defaultButtons = [
    { key: "market", label: t("بازار زنده", "Live Market"), hint: t("چارت + خبر فوری", "Chart + breaking news") },
    { key: "token", label: t("توکن Arco", "Arco Token"), hint: t("شمارش‌معکوس پیش‌فروش", "Countdown to pre-sale") },
    { key: "headline", label: t("خبر مهم", "Headline"), hint: t("تیتر + متن + ویدیو", "Title + text + video") },
    { key: "tv", label: t("تلویزیون زنده", "Live TV"), hint: t("شبکه جهانی رایگان", "Free global channel") },
  ];

  const tvChannels: TVChannel[] = [
    { id: "k24-youtube", name: "Kurdistan24 (YouTube)", type: "youtube", embedUrl: "https://www.youtube.com/embed/live_stream?channel=UC3RHl2mbrQbHeXdY15NmXZw" },

    { id: "rudaw", name: "Rudaw", type: "hls", hlsUrl: "https://svs.itworkscdn.net/rudawlive/rudawlive.smil/playlist.m3u8" },
    { id: "nrt", name: "NRT", type: "hls", hlsUrl: "https://media.streambrothers.com:1936/8226/8226/playlist.m3u8" },
    { id: "kurdistan-tv", name: "Kurdistan TV", type: "hls", hlsUrl: "https://5a3ed7a72ed4b.streamlock.net/live/SMIL:myStream.smil/playlist.m3u8" },
    { id: "iranintl", name: "Iran International", type: "hls", hlsUrl: "https://dev-live.livetvstream.co.uk/LS-63503-4/chunklist_b1196000.m3u8" },
    { id: "voa-persian", name: "VoA Persian", type: "hls", hlsUrl: "https://voa-ingest.akamaized.net/hls/live/2033876/tvmc07/playlist.m3u8" },
    { id: "sky-news-arabia", name: "Sky News Arabia", type: "hls", hlsUrl: "https://stream.skynewsarabia.com/hls/sna_720.m3u8" },
    { id: "al-jazeera", name: "Al Jazeera", type: "hls", hlsUrl: "https://live-hls-web-aja.getaj.net/AJA/index.m3u8" },
    { id: "al-arabiya", name: "Al Arabiya", type: "hls", hlsUrl: "https://live.alarabiya.net/alarabiapublish/alarabiya.smil/playlist.m3u8" },
  ];
  const [tvActive, setTvActive] = useState<string>(tvChannels[0].id);

  const [tvUserGesture, setTvUserGesture] = useState(false);
  const markGesture = () => setTvUserGesture(true);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <header className="h-16 bg-white shadow-sm border-b border-slate-200 flex items-center px-4 justify-between sticky top-0 z-50">
        <div className="font-bold text-indigo-900 text-lg">xpaydo</div>
        <nav className="flex items-center gap-4 flex-wrap">
          {headerMenus.map((menu, i) => (
            <NavItem key={i} label={menu.label} items={menu.items} onSelect={openOverlay} />
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <button onClick={() => setLang(lang === "fa" ? "en" : "fa")} className="px-2 py-1 border rounded-lg text-sm">
            {lang === "fa" ? "EN" : "فا"}
          </button>
          <button onClick={() => openOverlay(t("ورود / ثبت‌نام", "Login / Register"))} className="px-3 py-1.5 rounded-xl bg-indigo-900 text-white text-sm">
            {t("ورود / ثبت‌نام", "Login / Register")}
          </button>
        </div>
      </header>

      {/* Main */}
      <main
        className="grid gap-4 w-full flex-1 px-2 overflow-hidden"
        style={{ gridTemplateColumns: isRTL ? "15% 57% 28%" : "15% 57% 28%", height: mainHeight }}
      >
        {(isRTL ? ["free", "main", "premium"] : ["premium", "main", "free"]).map((col, idx) => {
          const effectiveCol = isRTL && (col === "free" || col === "premium") ? (col === "free" ? "premium" : "free") : col;

          if (effectiveCol === "free")
            return (
              <aside key={idx} className="py-3 overflow-hidden" style={{ height: mainHeight }}>
                <ColumnCard title={t("خدمات رایگان", "Free Services")}>
                  <ul className="space-y-2 text-sm leading-6">
                    {freeServices.map((group, g) => (
                      <li key={g}>
                        <details>
                          <summary className="font-semibold hover:text-indigo-700">{group.label}</summary>
                          <ul className="ml-4 mt-1 space-y-1">
                            {group.items.map((sub, s) => (
                              <li key={s} className="hover:text-indigo-700 cursor-pointer" onClick={() => openOverlay(sub)}>
                                {sub}
                              </li>
                            ))}
                          </ul>
                        </details>
                      </li>
                    ))}
                  </ul>
                </ColumnCard>
              </aside>
            );

          if (effectiveCol === "premium")
            return (
              <aside key={idx} className="py-3 overflow-hidden" style={{ height: mainHeight }}>
                <ColumnCard title={t("خدمات کاربران تأیید‌شده", "Verified User Services")}>
                  <ul className="space-y-2 text-sm leading-6">
                    {premiumServices.map((group, g) => (
                      <li key={g}>
                        {group.items.length > 0 ? (
                          <details>
                            <summary className="font-semibold hover:text-indigo-700">{group.label}</summary>
                            <ul className="ml-4 mt-1 space-y-1">
                              {group.items.map((sub, s) => (
                                <li key={s} className="hover:text-indigo-700 cursor-pointer" onClick={() => openOverlay(sub)}>
                                  {sub}
                                </li>
                              ))}
                            </ul>
                          </details>
                        ) : (
                          <div className="font-semibold hover:text-indigo-700 cursor-pointer" onClick={() => openOverlay(group.label)}>
                            {group.label}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </ColumnCard>
              </aside>
            );

          // main (middle)
          return (
            <section key={idx} className="relative py-2 overflow-hidden">
              <div className="h-full w-full rounded-2xl bg-white shadow-sm border border-slate-200 flex flex-col sticky top-[64px]">
                {/* Top buttons */}
                <div className="px-4 py-2 border-b border-slate-100 bg-slate-50 flex flex-wrap items-center gap-2">
                  {defaultButtons
                    .filter((b) => b.key !== "tv")
                    .map((b) => (
                      <button
                        key={b.key}
                        onClick={() => setActiveDefault(b.key)}
                        title={b.hint}
                        className={`px-3 py-1.5 rounded-full text-sm border transition ${
                          activeDefault === b.key ? "bg-indigo-900 text-white border-indigo-900" : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300"
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}

                  <TVModeButton
                    isActive={activeDefault === "tv"}
                    setActiveDefault={(k) => {
                      setActiveDefault(k);
                      if (k === "tv") markGesture();
                    }}
                    channels={tvChannels}
                    activeId={tvActive}
                    onSelectChannel={(id) => {
                      setTvActive(id);
                      markGesture();
                    }}
                    t={t}
                    isRTL={isRTL}
                  />
                </div>

                {/* Content */}
                <div className="relative flex-1 min-h-0 overflow-hidden">
                  <div className="absolute inset-0 overflow-hidden">
                    <DefaultDisplay
                      which={activeDefault}
                      t={t}
                      tv={{ channels: tvChannels, activeId: tvActive }}
                      preferUnmuted={tvUserGesture}
                    />
                  </div>

                  {/* Overlay */}
                  <AnimatePresence>
                    {overlayOpen && (
                      <motion.div
                        initial={{ y: "100%", opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: "100%", opacity: 0 }}
                        transition={{ type: "spring", stiffness: 120, damping: 18 }}
                        className="absolute top-0 left-0 right-0 z-20 bg-white/95 backdrop-blur border-t border-slate-200"
                        style={{ bottom: FOOTER_H }}
                      >
                        <div className="flex items-center justify-between px-4 py-2 border-b">
                          <div className="text-sm text-slate-600">{overlayTitle}</div>
                          <button onClick={() => setOverlayOpen(false)} className="p-1 rounded hover:bg-slate-100">
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                        <div className="p-4 space-y-3 overflow-y-auto h-[calc(100%-48px)]">
                          {[...Array(5)].map((_, i) => (
                            <div key={i} className="p-4 rounded-xl border border-slate-200 hover:border-indigo-300 transition shadow-sm">
                              <div className="font-semibold">
                                {t("مورد", "Item")} {i + 1} {t("برای", "for")} {overlayTitle}
                              </div>
                              <p className="text-sm text-slate-600 mt-1">
                                {t("توضیحات نمونه", "Sample description")} {t("برای", "for")} {overlayTitle}…
                              </p>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Search */}
                <form onSubmit={onSearchSubmit} className="px-4 py-2 border-t border-slate-100 bg-slate-50">
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Search className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={t("جستجو در سایت / وب…", "Search in site / web…")}
                        className="w-full pr-10 pl-3 h-9 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400"
                      />
                    </div>
                    <SearchModeButton mode={searchMode} onModeChange={setSearchMode} isRTL={isRTL} t={t} />
                  </div>
                </form>
              </div>
            </section>
          );
        })}
      </main>

      {/* Footer کوتاه‌تر */}
      <footer className="h-10 sticky bottom-0 z-50 bg-white/80 backdrop-blur border-t border-slate-200">
        <div className="w-full h-full px-4 flex items-center justify-between text-sm text-slate-600">
          <div>© {new Date().getFullYear()} xpaydo</div>
          <div className="flex items-center gap-4">
            <a className="hover:text-indigo-700" href="#">{t("قوانین", "Terms")}</a>
            <a className="hover:text-indigo-700" href="#">{t("حریم خصوصی", "Privacy")}</a>
            <a className="hover:text-indigo-700" href="#">{t("پشتیبانی", "Support")}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ───────── SearchModeButton (باز شدن به پایین + دو گزینه کنار هم) ───────── */
function SearchModeButton({
  mode,
  onModeChange,
  isRTL,
  t,
}: {
  mode: "normal" | "ai";
  onModeChange: (m: "normal" | "ai") => void;
  isRTL: boolean;
  t: (fa: string, en: string) => string;
}) {
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });

  const updateCoords = () => {
    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const left = isRTL ? rect.left : rect.right - 200;
    const top = rect.bottom + 8; // فقط به سمت پایین
    setCoords({ top, left });
  };

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(updateCoords);

    const onScrollOrResize = () => updateCoords();
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (menuRef.current && !menuRef.current.contains(target) && btnRef.current && !btnRef.current.contains(target)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);

    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, isRTL]);

  return (
    <>
      <button
        ref={btnRef}
        type="submit"
        className="h-10 px-4 pr-9 rounded-xl bg-indigo-900 text-white text-sm relative"
      >
        {mode === "normal" ? t("جستجو", "Search") : t("جستجوی AI", "AI Search")}
        <span
          className="absolute inset-y-0 right-0 w-9 inline-flex items-center justify-center rounded-r-xl hover:bg-indigo-800 cursor-pointer"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen((o) => !o);
          }}
        >
          <ChevronDown className="w-4 h-4" />
        </span>
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            className="bg-white rounded-xl border border-slate-200 shadow-md z-[10000]"
            style={{ position: "fixed", top: coords.top, left: coords.left, width: 200 }}
          >
            <div className="flex items-center gap-2 p-2">
              <button
                className="px-3 py-1.5 rounded-full text-sm border bg-white hover:bg-slate-100"
                onClick={() => { onModeChange("normal"); setOpen(false); }}
              >
                {t("جستجو", "Search")}
              </button>
              <button
                className="px-3 py-1.5 rounded-full text-sm border bg-white hover:bg-slate-100"
                onClick={() => { onModeChange("ai"); setOpen(false); }}
              >
                {t("جستجوی AI", "AI Search")}
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

/* ─────────── NavItem ─────────── */
function NavItem({ label, items, onSelect }: { label: string; items: string[]; onSelect: (val: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button className="flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-slate-50 text-slate-700" onClick={() => setOpen((o) => !o)}>
        {label}
        <ChevronDown className="w-4 h-4" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute top-full left-0 mt-1 w-56 bg-white rounded-xl border border-slate-200 shadow-md z-50"
          >
            {items.map((it, i) => (
              <a key={i} className="block px-3 py-2 hover:bg-slate-100 cursor-pointer" onClick={() => onSelect(it)}>
                {it}
              </a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ───────── ColumnCard ───────── */
function ColumnCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 h-full flex flex-col overflow-hidden">
      {title && <h3 className="font-semibold text-slate-700 mb-3">{title}</h3>}
      <div className="flex-1 overflow-y-auto pr-1">{children}</div>
    </div>
  );
}

/* ───────── TV dropdown button (درازتر) ───────── */
function TVModeButton({
  isActive,
  setActiveDefault,
  channels,
  activeId,
  onSelectChannel,
  t,
  isRTL,
}: {
  isActive: boolean;
  setActiveDefault: (k: string) => void;
  channels: TVChannel[];
  activeId: string;
  onSelectChannel: (id: string) => void;
  t: (fa: string, en: string) => string;
  isRTL: boolean;
}) {
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 220 });

  const updateCoords = () => {
    if (!btnRef.current) return;
    const r = btnRef.current.getBoundingClientRect();
    const w = 220;
    const left = isRTL ? r.left : r.right - w;
    const top = r.bottom + 8;
    setCoords({ top, left, width: w });
  };

  useEffect(() => {
    if (!open) return;
    updateCoords();
    const close = (e: MouseEvent) => {
      const nd = e.target as Node;
      if (menuRef.current && !menuRef.current.contains(nd) && btnRef.current && !btnRef.current.contains(nd)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", esc);
    window.addEventListener("scroll", updateCoords, true);
    window.addEventListener("resize", updateCoords);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("keydown", esc);
      window.removeEventListener("scroll", updateCoords, true);
      window.removeEventListener("resize", updateCoords);
    };
  }, [open, isRTL]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={() => setActiveDefault("tv")}
        className={`pl-4 pr-12 py-1.5 min-w-[168px] rounded-full text-sm border relative ${
          isActive ? "bg-indigo-900 text-white border-indigo-900" : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300"
        }`}
        title={t("تلویزیون زنده", "Live TV")}
      >
        {t("تلویزیون زنده", "Live TV")}
        <span
          className="absolute inset-y-0 right-0 w-10 inline-flex items-center justify-center rounded-r-full hover:bg-indigo-800/10 cursor-pointer"
          onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}
        >
          <ChevronDown className="w-4 h-4" />
        </span>
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            className="bg-white rounded-xl border border-slate-200 shadow-md z-[10000] overflow-hidden"
            style={{ position: "fixed", top: coords.top, left: coords.left, width: coords.width }}
          >
            {channels.map((c) => (
              <div
                key={c.id}
                onClick={() => { onSelectChannel(c.id); setActiveDefault("tv"); setOpen(false); }}
                className={`px-3 py-2 text-sm cursor-pointer hover:bg-slate-100 ${activeId === c.id ? "bg-slate-50 font-medium" : ""}`}
              >
                {c.name}
              </div>
            ))}
          </div>,
          document.body
        )}
    </>
  );
}

/* ───────── TV Pane ───────── */
function TVPane({
  channels,
  activeId,
  t,
  preferUnmuted,
}: {
  channels: TVChannel[];
  activeId: string;
  t: (fa: string, en: string) => string;
  preferUnmuted: boolean;
}) {
  const current = channels.find((c) => c.id === activeId)!;
  return (
    <div className="w-full h-full bg-black">
      {current.type === "youtube" ? (
        <YouTubeEmbed baseSrc={current.embedUrl} title={`${current.name} Live`} preferUnmuted={preferUnmuted} />
      ) : (
        <HlsPlayer src={current.hlsUrl} title={`${current.name} Live`} t={t} preferUnmuted={preferUnmuted} />
      )}
    </div>
  );
}

/* ───────── YouTube (remount برای اعمال صدا بعد از ژسچر) ───────── */
function YouTubeEmbed({
  baseSrc,
  title,
  preferUnmuted,
}: {
  baseSrc: string;
  title?: string;
  preferUnmuted: boolean;
}) {
  const sep = baseSrc.includes("?") ? "&" : "?";
  const finalSrc =
    `${baseSrc}${sep}autoplay=1&playsinline=1&mute=${preferUnmuted ? 0 : 1}` +
    `&controls=1&modestbranding=1&rel=0`;
  return (
    <iframe
      key={`yt-${preferUnmuted ? "u" : "m"}`} // remount وقتی preferUnmuted تغییر کند
      src={finalSrc}
      title={title || "Live"}
      allow="autoplay; encrypted-media; picture-in-picture"
      allowFullScreen
      className="w-full h-full"
    />
  );
}

/* ───────── HLS Player ───────── */
function HlsPlayer({
  src,
  title,
  t,
  preferUnmuted,
}: {
  src: string;
  title?: string;
  t: (fa: string, en: string) => string;
  preferUnmuted: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [muted, setMuted] = useState(!preferUnmuted);

  const pickVideoLevel = (hls: Hls) => {
    const avcIdx = hls.levels.findIndex((l: any) => {
      const attrs = (l as any)?.attrs;
      const codecs = (attrs?.CODECS as string) || [l?.audioCodec, l?.videoCodec].filter(Boolean).join(",");
      return typeof codecs === "string" && codecs.toLowerCase().includes("avc1");
    });
    if (avcIdx >= 0) {
      (hls as any).currentLevel = avcIdx;
      return;
    }
    const vidIdx = hls.levels.findIndex((L: any) => (L?.width ?? 0) > 0 || (L?.height ?? 0) > 0 || !!L?.videoCodec);
    if (vidIdx >= 0) (hls as any).currentLevel = vidIdx;
  };

  const attachAndPlay = async (url: string) => {
    const video = videoRef.current;
    if (!video) return;

    setLoading(true);
    setErr(null);

    const tryPlay = async (wantMuted: boolean) => {
      video.muted = wantMuted;
      try {
        video.volume = wantMuted ? 0 : 1;
        await video.play();
        setMuted(wantMuted);
        setLoading(false);
        return true;
      } catch {
        return false;
      }
    };

    if (Hls.isSupported()) {
      hlsRef.current?.destroy();
      const hls = new Hls({ capLevelToPlayerSize: true, lowLatencyMode: false, startLevel: -1 });
      hlsRef.current = hls;

      hls.attachMedia(video);
      hls.on(Hls.Events.MEDIA_ATTACHED, () => hls.loadSource(url));

      hls.on(Hls.Events.MANIFEST_PARSED, async () => {
        pickVideoLevel(hls);
        if (preferUnmuted) {
          const ok = await tryPlay(false);
          if (!ok) await tryPlay(true);
        } else {
          const ok = await tryPlay(true);
          if (!ok) setLoading(false);
        }
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (_e, data: any) => {
        const L = (hls as any).levels?.[data.level];
        const hasVideo = (L?.width ?? 0) > 0 || (L?.height ?? 0) > 0 || !!L?.videoCodec;
        if (!hasVideo) pickVideoLevel(hls);
      });

      hls.on(Hls.Events.ERROR, (_e, data: any) => {
        if (data?.fatal) {
          setErr(t("خطا در پخش استریم", "Stream playback error"));
          setLoading(false);
        }
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = url;
      if (preferUnmuted) {
        const ok = await tryPlay(false);
        if (!ok) await tryPlay(true);
      } else {
        const ok = await tryPlay(true);
        if (!ok) setLoading(false);
      }
    } else {
      setErr(t("این مرورگر HLS را پشتیبانی نمی‌کند", "This browser doesn't support HLS"));
      setLoading(false);
    }
  };

  useEffect(() => {
    attachAndPlay(src);
    return () => {
      hlsRef.current?.destroy();
      hlsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, preferUnmuted]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted]);

  const togglePiP = async () => {
    const video = videoRef.current as any;
    if (!video) return;
    try {
      if (document.pictureInPictureElement) {
        await (document as any).exitPictureInPicture();
      } else if ((document as any).pictureInPictureEnabled && !video.disablePictureInPicture) {
        await video.requestPictureInPicture();
      }
    } catch {}
  };

  const retry = () => attachAndPlay(src);

  return (
    <div className="relative w-full h-full bg-black">
      <video ref={videoRef} controls playsInline preload="auto" crossOrigin="anonymous" className="w-full h-full bg-black" />
      {loading && <div className="absolute inset-0 flex items-center justify-center text-white/90 text-sm">{title || "Loading…"}</div>}
      {err && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
          <div className="px-3 py-1.5 rounded bg-white text-red-700 text-sm shadow">{err}</div>
          <button onClick={retry} className="px-3 py-1.5 rounded bg-indigo-600 text-white text-sm shadow">{t("تلاش دوباره", "Retry")}</button>
        </div>
      )}
      <div className="absolute bottom-3 right-3 flex items-center gap-2">
        <button onClick={() => setMuted((m) => !m)} className="px-2 py-1 text-xs rounded bg-white/90 hover:bg-white shadow" title={muted ? t("بی‌صدا", "Muted") : t("با صدا", "Unmuted")}>
          {muted ? t("بی‌صدا", "Mute") : t("با صدا", "Sound")}
        </button>
        <button onClick={togglePiP} className="px-2 py-1 text-xs rounded bg-white/90 hover:bg-white shadow" title="Picture in Picture">
          PiP
        </button>
      </div>
    </div>
  );
}

/* ───────── DefaultDisplay ───────── */
function DefaultDisplay({
  which,
  t,
  tv,
  preferUnmuted,
}: {
  which: string;
  t: (fa: string, en: string) => string;
  tv?: { channels: TVChannel[]; activeId: string };
  preferUnmuted?: boolean;
}) {
  if (which === "market") return <div className="p-4">{t("چارت بازار زنده + خبر فوری", "Live market chart + breaking news")}</div>;
  if (which === "token") return <div className="p-4">{t("اطلاعات توکن Arco + شمارش معکوس", "Arco Token info + countdown")}</div>;
  if (which === "headline") return <div className="p-4">{t("خبر مهم جهان + ویدیو", "World top headline + video")}</div>;
  if (which === "tv" && tv) return <TVPane channels={tv.channels} activeId={tv.activeId} t={t} preferUnmuted={!!preferUnmuted} />;
  return null;
}
