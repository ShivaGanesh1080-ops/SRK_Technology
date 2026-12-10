export type HolidayPhase = "christmas" | "newyear" | null;

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

function toISTComponents(date: Date) {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  return {
    year: ist.getUTCFullYear(),
    month: ist.getUTCMonth(), // 0 = Jan, 11 = Dec
    day: ist.getUTCDate(),
  };
}

/**
 * Returns the active seasonal holiday phase based on IST time:
 * - "christmas": Dec 1 – Dec 26
 * - "newyear": Dec 27 – Jan 1
 * - null: Auto-expires on Jan 2 (00:00 IST) and stays off until Dec 1.
 */
export function getActiveHolidayPhase(now: Date = new Date()): HolidayPhase {
  const { month, day } = toISTComponents(now);

  if (month === 11) {
    return day <= 26 ? "christmas" : "newyear";
  }

  // Active on Jan 1, auto-expires on Jan 2 (day >= 2)
  if (month === 0 && day === 1) {
    return "newyear";
  }

  return null;
}

export function getCelebrationYear(now: Date = new Date()): number {
  const { year, month } = toISTComponents(now);
  return month === 11 ? year + 1 : year;
}
