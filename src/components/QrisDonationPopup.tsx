"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Check, Copy, Download, Heart, QrCode, ShieldCheck, Sparkles, Tv, Wallet, Zap } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { getTranslations } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type DonationOptionId = "qris" | "bep20" | "trc20" | "erc20";

interface CryptoOption {
  id: Exclude<DonationOptionId, "qris">;
  label: string;
  networkName: string;
  address: string;
  feeTag?: string;
}

const CRYPTO_OPTIONS: CryptoOption[] = [
  {
    id: "bep20",
    label: "USDT (BEP20)",
    networkName: "BEP20 (BNB Smart Chain)",
    address: "0x12eeeda6a39b6c29bbf43229f70c94e018cdb085",
    feeTag: "Low Fee",
  },
  {
    id: "trc20",
    label: "USDT (TRC20)",
    networkName: "TRC20 (TRON)",
    address: "TNaZb1R31sJzdR63916zY4wX2HoCtDmzsD",
    feeTag: "Popular",
  },
  {
    id: "erc20",
    label: "USDT (ERC20)",
    networkName: "ERC20 (Ethereum)",
    address: "0x12eeeda6a39b6c29bbf43229f70c94e018cdb085",
  },
];

const DONATION_TABS: { id: DonationOptionId; label: string }[] = [
  { id: "qris", label: "QRIS" },
  ...CRYPTO_OPTIONS.map((opt) => ({ id: opt.id, label: opt.label })),
];

export default function QrisDonationPopup() {
  const { language, displayLanguage } = useLanguage();
  const t = getTranslations(displayLanguage);

  const [isVisible, setIsVisible] = useState(false);
  const [countdown, setCountdown] = useState(10);
  const [selectedOption, setSelectedOption] = useState<DonationOptionId>(() =>
    language === "en" ? "bep20" : "qris"
  );
  const [hasUserSelectedTab, setHasUserSelectedTab] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setIsVisible(true);

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!hasUserSelectedTab) {
      setSelectedOption(language === "en" ? "bep20" : "qris");
    }
  }, [language, hasUserSelectedTab]);

  useEffect(() => {
    if (!copiedId) return;
    const timeout = setTimeout(() => setCopiedId(null), 2000);
    return () => clearTimeout(timeout);
  }, [copiedId]);

  const handleCopy = async (option: CryptoOption) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(option.address);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = option.address;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopiedId(option.id);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (!isVisible) return null;

  const activeCrypto = CRYPTO_OPTIONS.find((opt) => opt.id === selectedOption);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-4 animate-in fade-in duration-300">
      <div className="relative w-full max-w-[410px] max-h-[92dvh] overflow-y-auto rounded-3xl bg-zinc-900 border border-white/10 shadow-[0_20px_70px_-15px_rgba(168,85,247,0.45)] animate-in zoom-in-95 duration-500">
        {/* Top Accent Gradient Line */}
        <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />

        {/* Subtle Top Glow */}
        <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-40 rounded-full bg-purple-600/20 blur-3xl" />

        <div className="relative p-5 sm:p-6 space-y-4">
          {/* Header Badge + Copy */}
          <div className="text-center space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/25 text-rose-300 text-[11px] font-semibold">
              <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500 animate-pulse" />
              <span>{t.donation.badge}</span>
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-extrabold leading-tight bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              {t.donation.title}
            </h2>

            <p className="text-xs sm:text-sm text-zinc-300/90 leading-relaxed">
              {t.donation.descriptionPrefix}{" "}
              <span className="font-semibold text-white">SekaiDrama</span>
              {t.donation.descriptionSuffix}
            </p>

            {/* Value Highlights */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-zinc-300 font-medium">
                <Sparkles className="w-3 h-3 text-purple-400" />
                {t.donation.perkAdFree}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-zinc-300 font-medium">
                <Zap className="w-3 h-3 text-amber-400" />
                {t.donation.perkFast}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-zinc-300 font-medium">
                <Tv className="w-3 h-3 text-sky-400" />
                {t.donation.perkPlatforms}
              </span>
            </div>
          </div>

          {/* 4 Payment Method Selector */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 text-center">
              {t.donation.chooseMethod}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DONATION_TABS.map((tab) => {
                const isActive = selectedOption === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setSelectedOption(tab.id);
                      setHasUserSelectedTab(true);
                      setCopiedId(null);
                    }}
                    className={cn(
                      "flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all duration-200",
                      isActive
                        ? "bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white border-transparent shadow-lg shadow-purple-500/25 scale-[1.01]"
                        : "bg-zinc-800/80 text-zinc-300 border-white/10 hover:bg-zinc-800 hover:text-white"
                    )}
                  >
                    {tab.id === "qris" ? (
                      <QrCode className="w-3.5 h-3.5 flex-shrink-0" />
                    ) : (
                      <Wallet className="w-3.5 h-3.5 flex-shrink-0" />
                    )}
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Payment Panel */}
          {selectedOption === "qris" ? (
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 flex flex-col items-center space-y-3">
              {/* Strict square non-shrinking QRIS frame */}
              <div className="shrink-0 w-48 h-48 sm:w-52 sm:h-52 aspect-square rounded-2xl bg-white p-2.5 shadow-xl ring-1 ring-black/5">
                <div className="relative w-full h-full">
                  <Image
                    src="/qris.jpg"
                    alt="QRIS Donation"
                    fill
                    className="object-contain"
                    sizes="208px"
                    priority
                  />
                </div>
              </div>

              <div className="text-center space-y-1">
                <p className="text-xs font-semibold text-zinc-200">
                  {t.donation.qrisHint}
                </p>
                <p className="text-[11px] text-zinc-400">
                  {t.donation.qrisSupportNote}
                </p>
              </div>

              <a
                href="/qris.jpg"
                download="SekaiDrama-QRIS.jpg"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-[11px] font-medium text-zinc-200 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.donation.saveQris}</span>
              </a>
            </div>
          ) : activeCrypto ? (
            <div className="rounded-2xl border border-white/10 bg-zinc-950/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-bold text-xs flex items-center justify-center flex-shrink-0">
                    ₮
                  </span>
                  <span className="text-xs font-bold text-white whitespace-nowrap">
                    {activeCrypto.label}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {activeCrypto.feeTag && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 whitespace-nowrap">
                      {activeCrypto.feeTag}
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/25 whitespace-nowrap">
                    {activeCrypto.networkName}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-medium text-zinc-400">
                  {t.donation.walletAddressLabel}
                </p>
                <div className="p-3 rounded-xl bg-zinc-900 border border-white/10 font-mono text-xs break-all select-all text-zinc-100 leading-relaxed">
                  {activeCrypto.address}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(activeCrypto)}
                className={cn(
                  "w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all border",
                  copiedId === activeCrypto.id
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    : "bg-white/10 hover:bg-white/15 text-white border-white/15"
                )}
              >
                {copiedId === activeCrypto.id ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{t.donation.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>{t.donation.copyAddress}</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-400 text-center leading-snug">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                <span>{t.donation.networkWarning(activeCrypto.networkName)}</span>
              </div>
            </div>
          ) : null}

          {/* Close Button / Countdown */}
          <div className="space-y-2 pt-1">
            <button
              onClick={() => setIsVisible(false)}
              disabled={countdown > 0}
              className={cn(
                "w-full py-3 px-4 rounded-xl font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2",
                countdown > 0
                  ? "bg-zinc-800 text-zinc-400 cursor-not-allowed border border-white/5"
                  : "bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:brightness-110 text-white shadow-lg shadow-purple-500/30 hover:-translate-y-0.5"
              )}
            >
              {countdown > 0 ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4 text-zinc-400"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>{t.donation.closeIn(countdown)}</span>
                </>
              ) : (
                t.donation.continueWatching
              )}
            </button>

            <p className="text-[11px] text-center text-zinc-500">
              {t.donation.thankYouNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
