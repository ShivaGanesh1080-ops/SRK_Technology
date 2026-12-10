"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Snowflake } from "lucide-react";
import { getActiveHolidayPhase, getCelebrationYear, HolidayPhase } from "@/lib/seasonal";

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
      initial={{ opacity: 0, scale: 0.5, y: -6, rotate: -25 }}
      animate={{ opacity: 1, scale: 1, y: 0, rotate: -14 }}
      transition={{ type: "spring", stiffness: 320, damping: 18 }}
      aria-hidden="true"
      className="pointer-events-none absolute -top-2.5 -left-2.5 z-20 origin-bottom-right"
    >
      <span className="inline-block transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
        <svg
          width="26"
          height="22"
          viewBox="0 0 36 30"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-sm"
        >
          <defs>
            <linearGradient id="srkSantaRed" x1="6" y1="4" x2="28" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="60%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#991B1B" />
            </linearGradient>
          </defs>
          {/* Hat Crown + Drooping Tip */}
          <path
            d="M6.5 20.5C8 11.5 13 4.5 20 4.5C25.5 4.5 29.5 8.5 31 14L27 14.8C25.5 11.8 23.5 10.8 21.5 11.2C23.5 14 25 17 25.5 20.5H6.5Z"
            fill="url(#srkSantaRed)"
          />
          {/* Subtle highlight fold */}
          <path
            d="M11 18.5C12.2 12.2 15.5 7.8 20.5 7"
            stroke="#FCA5A5"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.65"
          />
          {/* White fluffy pom-pom */}
          <circle cx="30.5" cy="15.2" r="3.4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
          {/* White fluffy brim */}
          <rect
            x="4.5"
            y="19.5"
            width="23"
            height="6.2"
            rx="3.1"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="1"
          />
        </svg>
      </span>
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
      className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold border shadow-xs ${
        phase === "christmas"
          ? "bg-red-50 text-red-700 border-red-200"
          : "bg-amber-50 text-amber-800 border-amber-200"
      }`}
    >
      {phase === "christmas" ? (
        <>
          <Snowflake className="w-3 h-3 text-emerald-600" />
          <span>Xmas &apos;{String(year).slice(-2)}</span>
        </>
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
        <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
        <span>
          {phase === "christmas"
            ? `Season's Greetings • Merry Christmas & Happy New Year ${year}`
            : `Happy New Year ${year} • Fresh Engineering Cohorts Open`}
        </span>
      </div>
    </motion.div>
  );
}
