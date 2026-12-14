
const GTM_ID = import.meta.env.VITE_GTM_ID;
const isValidGTMId = /^GTM-[A-Z0-9]+$/.test(GTM_ID || "");
declare global {
  interface Window {
    dataLayer: Record<string, unknown>[];
  }
}

let initialized = false;

export const initializeGTM = (): void => {
  if (typeof window === "undefined" || initialized || !isValidGTMId) {
    return;
  }

  // Prevent duplicate installation
  if (document.getElementById("gtm-script")) {
    initialized = true;
    return;
  }

  initialized = true;

  window.dataLayer = window.dataLayer || [];

  window.dataLayer.push({
    "gtm.start": new Date().getTime(),
    event: "gtm.js",
  });

  const script = document.createElement("script");

  script.id = "gtm-script";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;

  document.head.appendChild(script);
};

// Push custom events to Google Tag Manager
export const pushGTMEvent = (
  event: string,
  parameters: Record<string, string> = {}
): void => {
  if (typeof window === "undefined" || !GTM_ID) {
    return;
  }

  window.dataLayer = window.dataLayer || [];

  window.dataLayer.push({
    ...parameters,
    event,
  });
};
