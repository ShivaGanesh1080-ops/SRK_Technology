"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Sparkles, X, ArrowRight } from "lucide-react";
import { getActiveHolidayPhase, getCelebrationYear, HolidayPhase } from "@/lib/seasonal";
import { ChristmasTreeIcon } from "@/components/seasonal/HolidayBadge";

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  opacity: number;
  color: string;
  twinkleOffset: number;
}

const CHRISTMAS_COLORS = [
  "rgba(59, 130, 246, 0.45)",  // crisp ice blue
  "rgba(148, 163, 184, 0.55)", // frost silver
  "rgba(16, 185, 129, 0.4)",   // festive emerald
  "rgba(225, 29, 72, 0.35)",   // festive crimson
  "rgba(234, 179, 8, 0.5)",    // warm gold
];

const NEWYEAR_COLORS = [
  "rgba(234, 179, 8, 0.55)",   // champagne gold
  "rgba(99, 102, 241, 0.45)",  // indigo sparkle
  "rgba(59, 130, 246, 0.45)",  // sky blue
  "rgba(168, 85, 247, 0.4)",   // violet
];

function HolidayCanvas({ phase }: { phase: Exclude<HolidayPhase, null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId = 0;
    const palette = phase === "christmas" ? CHRISTMAS_COLORS : NEWYEAR_COLORS;
    const count = 42;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.8 + 1.4,
      vx: (Math.random() - 0.5) * 0.45,
      vy: Math.random() * 0.8 + 0.45,
      opacity: Math.random() * 0.5 + 0.35,
      color: palette[Math.floor(Math.random() * palette.length)],
      twinkleOffset: Math.random() * Math.PI * 2,
    }));

    let tick = 0;
    const render = () => {
      tick += 0.02;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.x += p.vx + Math.sin(tick + p.twinkleOffset) * 0.25;
        p.y += p.vy;

        if (p.y > canvas.height + 10) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
        }
        if (p.x > canvas.width + 10) p.x = -10;
        if (p.x < -10) p.x = canvas.width + 10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity * (0.75 + 0.25 * Math.sin(tick * 2 + p.twinkleOffset));
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      animationId = window.requestAnimationFrame(render);
    };

    animationId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(animationId);
    };
  }, [phase]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-40"
    />
  );
}

export function HolidayOverlay() {
  const [phase, setPhase] = useState<HolidayPhase>(null);
  const [year, setYear] = useState<number>(2027);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const syncPhase = () => {
      const now = new Date();
      setPhase(getActiveHolidayPhase(now));
      setYear(getCelebrationYear(now));
    };

    syncPhase();
    // Re-check periodically so an open tab auto-expires on Jan 2 midnight IST
    const interval = window.setInterval(syncPhase, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  if (!phase) return null;

  const isChristmas = phase === "christmas";

  return (
    <>
      <HolidayCanvas phase={phase} />

      <AnimatePresence>
        {!dismissed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35 }}
            className={`relative z-50 text-white overflow-hidden print:hidden ${
              isChristmas
                ? "bg-gradient-to-r from-emerald-900 via-red-800 to-emerald-900"
                : "bg-gradient-to-r from-indigo-950 via-purple-900 to-blue-950"
            }`}
          >
            <div className="container mx-auto px-4 py-2 flex items-center justify-center gap-3 text-xs sm:text-sm font-medium relative">
              <div className="flex items-center gap-2 text-center pr-6">
                {isChristmas ? (
                  <ChristmasTreeIcon className="w-4 h-5 shrink-0" />
                ) : (
                  <Sparkles className="w-4 h-4 text-amber-300 animate-pulse shrink-0" />
                )}

                <span>
                  {isChristmas ? (
                    <>
                      <strong className="text-amber-200">Merry Christmas & Happy New Year {year}!</strong>{" "}
                      <span className="hidden sm:inline text-white/90">
                        Celebrate the festive tech season with hands-on SRK workshops.
                      </span>
                    </>
                  ) : (
                    <>
                      <strong className="text-amber-200">Happy New Year {year}!</strong>{" "}
                      <span className="hidden sm:inline text-white/90">
                        Kickstart {year} by building real production projects with SRK Technology.
                      </span>
                    </>
                  )}
                </span>

                <Link
                  href="/workshops"
                  className="inline-flex items-center gap-1 rounded-full bg-white/15 hover:bg-white/25 px-2.5 py-0.5 text-[11px] font-bold text-white border border-white/20 transition-colors shrink-0"
                >
                  <span>Explore</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <button
                type="button"
                onClick={() => setDismissed(true)}
                aria-label="Dismiss holiday banner"
                className="absolute right-3 p-1 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
