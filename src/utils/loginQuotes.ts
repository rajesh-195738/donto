type Shift = "morning" | "evening" | "night";
type Role = "doctor" | "clinic";
type Locale = "IN" | "GLOBAL";

/* =========================
   SHIFT DETECTION
   ========================= */
const getShift = (): Shift => {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "evening";
  return "night";
};

/* =========================
   LOCALE DETECTION
   ========================= */
const getLocale = (): Locale => {
  const lang = navigator.language.toLowerCase();

  // India-specific English
  if (lang.includes("en-in")) return "IN";

  return "GLOBAL";
};

/* =========================
   QUOTE LIBRARY
   ========================= */
const quotes: Record<Locale, Record<Role, Record<Shift, string[]>>> = {
  IN: {
    doctor: {
      morning: [
        "A new day to make a difference.",
        "Care begins with a calm mind.",
        "Your expertise shapes outcomes.",
      ],
      evening: [
        "Consistency builds trust.",
        "Every patient remembers care.",
        "Precision defines professionalism.",
      ],
      night: [
        "Quiet hours, critical decisions.",
        "Your vigilance saves lives.",
        "Care never sleeps.",
      ],
    },
    clinic: {
      morning: [
        "Operations aligned for better care.",
        "A smooth day starts with systems.",
        "Prepared teams deliver excellence.",
      ],
      evening: [
        "Efficiency keeps care moving.",
        "Strong processes support healing.",
        "Every detail matters.",
      ],
      night: [
        "Reliability defines great clinics.",
        "Care continues beyond daylight.",
        "Systems that never rest.",
      ],
    },
  },

  GLOBAL: {
    doctor: {
      morning: [
        "Healing begins with trust.",
        "Every decision matters.",
      ],
      evening: [
        "Compassion defines care.",
        "Precision earns confidence.",
      ],
      night: [
        "Presence matters most now.",
        "Steady hands, steady minds.",
      ],
    },
    clinic: {
      morning: [
        "Care starts with coordination.",
        "Strong systems enable healing.",
      ],
      evening: [
        "Efficiency supports outcomes.",
        "Consistency builds excellence.",
      ],
      night: [
        "Reliability around the clock.",
        "Care beyond hours.",
      ],
    },
  },
};

/* =========================
   PUBLIC API
   ========================= */
export const getLoginQuote = (role: Role): string => {
  const locale = getLocale();
  const shift = getShift();

  const pool =
    quotes[locale]?.[role]?.[shift] ??
    quotes.GLOBAL[role][shift];

  return pool[Math.floor(Math.random() * pool.length)];
};
