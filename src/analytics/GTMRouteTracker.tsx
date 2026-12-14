
import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { pushGTMEvent } from "./gtm";

const GTM_ALLOWED_PATHS = [
  "/",
  "/contact",
  "/career",
  "/about",
  "/clients",
  "/privacy-policy",
  "/delete-account",
  "/terms-conditions",
  "/banner",
  "/dental-news",
];

const GTMRouteTracker = () => {
  const location = useLocation();
  const previousLocation = useRef<string | null>(null);

  useEffect(() => {
    const currentLocation = location.pathname + location.search;
    const isAllowed = GTM_ALLOWED_PATHS.includes(location.pathname);

    if (!isAllowed) {
      previousLocation.current = null;
      return;
    }

    if (
      previousLocation.current !== null &&
      previousLocation.current !== currentLocation
    ) {
      pushGTMEvent("virtual_page_view", {
        page_path: currentLocation,
      });
    }

    previousLocation.current = currentLocation;
  }, [location.pathname, location.search]);

  return null;
};

export default GTMRouteTracker;
