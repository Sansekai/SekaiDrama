"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Check, Copy, QrCode, Wallet } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { getTranslations } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type DonationOptionId = "qris" | "bep20" | "trc20" | "erc20";

interface CryptoOption {
  id: Exclude<DonationOptionId, "qris">;
  label: string;
  networkName: string;
  address: string;
}

const CRYPTO_OPTIONS: CryptoOption[] = [
  {
    id: "bep20",
    label: "USDT (BEP20)",
    networkName: "BEP20 (BNB Smart Chain)",
    address: "0x12eeeda6a39b6c29bbf43229f70c94e018cdb085",
  },
  {
    id: "trc20",
    label: "USDT (TRC20)",
    networkName: "TRC20 (TRON)",
    address: "TNaZb1R31sJzdR63916zY4wX2HoCtDmzsD",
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
    // Show popup immediately when component mounts
    setIsVisible(true);

    // Countdown logic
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

  // Follow language change until user manually clicks a specific tab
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl w-full max-w-sm max-h-[92dvh] overflow-y-auto flex flex-col items-center p-6 border border-zinc-200 dark:border-zinc-800 animate-in zoom-in-95 duration-500">
        {/* Header content */}
        <div className="text-center space-y-2 mb-5">
          <h2 className="text-2xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {t.donation.title}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 font-medium leading-relaxed">
            {t.donation.descriptionPrefix}{" "}
            <b>https://drama.sansekai.my.id (SekaiDrama)</b>{" "}
            {t.donation.descriptionSuffix}
          </p>
        </div>

        {/* 4 Payment Method Options */}
        <div className="w-full mb-4 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 text-center">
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
                    "flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all",
                    isActive
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white border-transparent shadow-md"
                      : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200/80 dark:hover:bg-zinc-800"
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

        {/* Selected Option Content */}
        {selectedOption === "qris" ? (
          <>
            <div className="relative w-52 h-52 sm:w-56 sm:h-56 rounded-2xl overflow-hidden shadow-lg border-4 border-white dark:border-zinc-800 transition-transform hover:scale-105 duration-300 bg-white">
              <Image
                src="/qris.jpg"
                alt="QRIS Donation"
                fill
                className="object-cover"
                priority
              />
            </div>

            <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-400 font-medium text-center">
              {t.donation.qrisHint}
            </p>
          </>
        ) : activeCrypto ? (
          <div className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/70 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                {activeCrypto.label}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/15 text-purple-600 dark:text-purple-300 border border-purple-500/20">
                {activeCrypto.networkName}
              </span>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                {t.donation.walletAddressLabel}
              </p>
              <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-xs break-all select-all text-zinc-800 dark:text-zinc-100 leading-relaxed">
                {activeCrypto.address}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleCopy(activeCrypto)}
              className={cn(
                "w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all border",
                copiedId === activeCrypto.id
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                  : "bg-zinc-200/80 dark:bg-zinc-800 hover:bg-zinc-300/80 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-100 border-zinc-300 dark:border-zinc-700"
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

            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 text-center leading-snug">
              {t.donation.networkWarning(activeCrypto.networkName)}
            </p>
          </div>
        ) : null}

        {/* Close Button / Countdown */}
        <div className="mt-6 w-full">
          <button
            onClick={() => setIsVisible(false)}
            disabled={countdown > 0}
            className={`w-full py-3 px-4 rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2 ${
              countdown > 0
                ? "bg-zinc-200 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 cursor-not-allowed"
                : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-xl hover:shadow-2xl hover:-translate-y-1"
            }`}
          >
            {countdown > 0 ? (
              <>
                <svg className="animate-spin h-5 w-5 text-zinc-400 dark:text-zinc-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {t.donation.closeIn(countdown)}
              </>
            ) : (
              t.donation.continueWatching
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
