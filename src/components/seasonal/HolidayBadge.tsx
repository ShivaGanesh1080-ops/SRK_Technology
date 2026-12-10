"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { getActiveHolidayPhase, getCelebrationYear, HolidayPhase } from "@/lib/seasonal";

export function ChristmasTreeIcon({ className = "w-5 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 34"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Golden Star Topper */}
      <path
        d="M14 1L15.4 4.1L18.8 4.4L16.2 6.6L17 9.9L14 8.1L11 9.9L11.8 6.6L9.2 4.4L12.6 4.1L14 1Z"
        fill="#FACC15"
        stroke="#CA8A04"
        strokeWidth="0.6"
      />
      {/* Top Pine Tier */}
      <path d="M14 7L7 15.5H21L14 7Z" fill="#10B981" />
      {/* Middle Pine Tier */}
      <path d="M14 12L5 21.5H23L14 12Z" fill="#059669" />
      {/* Bottom Pine Tier */}
      <path d="M14 17L3.5 27.5H24.5L14 17Z" fill="#047857" />
      {/* Ornaments */}
      <circle cx="12" cy="13.5" r="1.2" fill="#EF4444" />
      <circle cx="16.5" cy="18.5" r="1.3" fill="#FACC15" />
      <circle cx="10.5" cy="20" r="1.2" fill="#60A5FA" />
      <circle cx="14.5" cy="24.2" r="1.3" fill="#EF4444" />
      <circle cx="19" cy="25" r="1.1" fill="#FACC15" />
      <circle cx="9" cy="25.2" r="1.1" fill="#FDE047" />
      {/* Trunk */}
      <rect x="11.5" y="27.5" width="5" height="5" rx="1" fill="#78350F" />
    </svg>
  );
}

export function SantaCapLogoOverlay() {
  const [phase, setPhase] = useState<HolidayPhase>(null);

  useEffect(() => {
    const sync = () => setPhase(getActiveHolidayPhase(new Date()));
    sync();
    const timer = window.setInterval(sync, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!phase) return null;

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.6, y: -4, rotate: -16 }}
      animate={{ opacity: 1, scale: 1, y: 0, rotate: -9 }}
      transition={{ type: "spring", stiffness: 320, damping: 20 }}
      aria-hidden="true"
      className="pointer-events-none absolute -top-[10px] -left-[5px] z-20 origin-bottom"
    >
      <span className="inline-block transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
        <svg
          width="28"
          height="22"
          viewBox="0 0 42 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_1px_1.5px_rgba(15,23,42,0.2)]"
        >
          <defs>
            <linearGradient id="srkSantaRed" x1="12" y1="3" x2="32" y2="23" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="55%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#991B1B" />
            </linearGradient>
          </defs>
          {/* Red Hat Crown drooping cleanly to the left */}
          <path
            d="M34 22C33.5 12 27.5 4.5 19.5 4C13 3.6 8 7.5 6.5 14L11 14.5C12.5 11.2 15 10.2 17.5 10.6C15.5 13.5 14 17 13.5 22H34Z"
            fill="url(#srkSantaRed)"
          />
          {/* Subtle highlight on crown */}
          <path
            d="M28.5 19C27.5 12.2 24 7.8 19 7"
            stroke="#FCA5A5"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.6"
          />
          {/* Soft white pom-pom at left tip */}
          <circle cx="7" cy="15.2" r="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.1" />
          {/* Curved fluffy white brim hugging the top of the letter S */}
          <path
            d="M11.5 22.5C11.5 20.6 13.1 19.2 15 19.4C19.5 19.9 27.5 19.9 32.8 19.4C34.7 19.2 36.2 20.6 36.2 22.5C36.2 24.4 34.7 25.8 32.8 25.6C27.5 25.1 19.5 25.1 15 25.6C13.1 25.8 11.5 24.4 11.5 22.5Z"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="1.1"
          />
        </svg>
      </span>
    </motion.span>
  );
}

export function HolidayLogoTree() {
  const [phase, setPhase] = useState<HolidayPhase>(null);

  useEffect(() => {
    const sync = () => setPhase(getActiveHolidayPhase(new Date()));
    sync();
    const timer = window.setInterval(sync, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!phase) return null;

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.7, y: 2 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 280, damping: 18, delay: 0.05 }}
      className="inline-flex items-center transition-transform duration-300 group-hover:scale-110"
      title="Season's Greetings from SRK"
    >
      <ChristmasTreeIcon className="w-[22px] h-[26px] drop-shadow-xs" />
    </motion.span>
  );
}

export function HolidayNavBadge() {
  const [phase, setPhase] = useState<HolidayPhase>(null);
  const [year, setYear] = useState<number>(2027);

  useEffect(() => {
    const sync = () => {
      const now = new Date();
      setPhase(getActiveHolidayPhase(now));
      setYear(getCelebrationYear(now));
    };
    sync();
    const timer = window.setInterval(sync, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!phase) return null;

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold border shadow-xs ${
        phase === "christmas"
          ? "bg-red-50 text-red-700 border-red-200"
          : "bg-amber-50 text-amber-800 border-amber-200"
      }`}
    >
      {phase === "christmas" ? (
        <span>Xmas &apos;{String(year).slice(-2)}</span>
      ) : (
        <>
          <Sparkles className="w-3 h-3 text-amber-500" />
          <span>{year} Edition</span>
        </>
      )}
    </motion.span>
  );
}

export function HolidayHeroPill() {
  const [phase, setPhase] = useState<HolidayPhase>(null);
  const [year, setYear] = useState<number>(2027);

  useEffect(() => {
    const sync = () => {
      const now = new Date();
      setPhase(getActiveHolidayPhase(now));
      setYear(getCelebrationYear(now));
    };
    sync();
    const timer = window.setInterval(sync, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!phase) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mb-4 flex justify-center"
    >
      <div
        className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold border shadow-sm ${
          phase === "christmas"
            ? "bg-gradient-to-r from-red-50 via-emerald-50 to-amber-50 text-emerald-900 border-emerald-200"
            : "bg-gradient-to-r from-amber-50 via-indigo-50 to-purple-50 text-indigo-900 border-amber-200"
        }`}
      >
        {phase === "christmas" ? (
          <ChristmasTreeIcon className="w-4 h-5 shrink-0" />
        ) : (
          <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
        )}
        <span>
          {phase === "christmas"
            ? `Season's Greetings • Merry Christmas & Happy New Year ${year}`
            : `Happy New Year ${year} • Fresh Engineering Cohorts Open`}
        </span>
      </div>
    </motion.div>
  );
}
