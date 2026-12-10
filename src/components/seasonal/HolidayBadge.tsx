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
      initial={{ opacity: 0, scale: 0.6, y: -4, rotate: -16 }}
      animate={{ opacity: 1, scale: 1, y: 0, rotate: -8 }}
      transition={{ type: "spring", stiffness: 320, damping: 20 }}
      aria-hidden="true"
      className="pointer-events-none absolute -top-[6px] -left-[3px] z-20 origin-bottom"
    >
      <span className="inline-block transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
        <svg
          width="21"
          height="16"
          viewBox="0 0 42 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_1px_1px_rgba(15,23,42,0.18)]"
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
          <circle cx="7" cy="15.2" r="3.8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.1" />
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
