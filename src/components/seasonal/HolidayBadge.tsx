"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Snowflake } from "lucide-react";
import { getActiveHolidayPhase, getCelebrationYear, HolidayPhase } from "@/lib/seasonal";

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
