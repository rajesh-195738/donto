import React, { useEffect, useRef, useState } from "react";
import { list, getUrl } from "@aws-amplify/storage";
import {
  Box,
  Typography,
  Button,
  IconButton,
  useTheme,
} from "@mui/material";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import Skeleton from "@mui/material/Skeleton";

type Role = "doctor" | "clinic" | "admin";
type Orientation = "horizontal" | "vertical";

type BannerMetaItem = {
  key: string;
  order?: number;
  title?: string;
  subtitle?: string;
  button?: { label: string; url: string };
  link?: string; // ✅ NEW: banner click URL
  overlayPosition?: "top-left" | "top-right" | "bottom-left" | "bottom-right" | "center";
  display?: Orientation;
};

type MetaFile = {
  defaultDurationMs?: number;
  banners?: BannerMetaItem[];
};

type BannerEntry = {
  key: string;
  url: string;
  meta?: BannerMetaItem;
};

interface BannerProps {
  role?: Role;
  orientation?: Orientation;
  autoPlay?: boolean;
  durationMs?: number; // fallback if meta.json doesn't provide
  heightPx?: number; // override height for vertical banners
  widthPct?: number; // override width for horizontal banners
  showDots?: boolean;
  showArrows?: boolean;
  className?: string;
}

const DEFAULT_DURATION = 3500;

const Banner: React.FC<BannerProps> = ({
  role = "doctor",
  orientation = "horizontal",
  autoPlay = true,
  durationMs,
  heightPx,
  widthPct = 100,
  showDots = true,
  showArrows = true,
  className,
}) => {
  const [entries, setEntries] = useState<BannerEntry[] | null>(null);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const theme = useTheme();
  const [metaFile, setMetaFile] = useState<MetaFile | null>(null);

  // builds folder path like "banners/doctor/horizontal/"
  const folderPath = `banners/${role}/${orientation}/`;

const handleBannerClick = (link?: string) => {
  if (!link) return;
  window.open(link, "_blank", "noopener,noreferrer");
};



  // fetch meta.json and list files; resolves signed URLs
 const loadFromS3 = async () => {
  setLoading(true);
  try {
    // list objects in path - listResult.items is the array!
    const listResult = await list({
      path: folderPath
    });

    // Access the items array from the response
    const items = listResult.items || [];

    // try to get meta.json
    const metaObj = items.find((f: any) => f.path === `${folderPath}meta.json`);

    let meta: MetaFile | null = null;
    if (metaObj) {
      try {
        const { url: metaUrl } = await getUrl({ path: metaObj.path });
        // Storage.get returns a signed URL for meta.json — fetch it
        const metaResp = await fetch(metaUrl.toString());
        meta = (await metaResp.json()) as MetaFile;
      } catch (e) {
        console.warn("Failed to load meta.json:", e);
        meta = null;
      }
    }
    setMetaFile(meta);
    // Filter out meta.json and directories; keep files only (images)
    const imageFiles = items.filter(
      (f: any) => 
        typeof f.path === "string" && 
        !f.path.endsWith("/") && 
        !f.path.endsWith("meta.json")
    );

    // Build entries with signed urls
    const entriesPromise = imageFiles.map(async (f: any) => {
      const { url } = await getUrl({ path: f.path });
      // meta matching by filename
      const filename = f.path.replace(folderPath, "");
      const metaItem = meta?.banners?.find((b) => b.key === filename);
      return { key: filename, url: url.toString(), meta: metaItem } as BannerEntry;
    });

    const resolved = await Promise.all(entriesPromise);

    // sort: if meta has order, use it; otherwise keep S3 order
    resolved.sort((a, b) => {
      const ao = a.meta?.order ?? Number.MAX_SAFE_INTEGER;
      const bo = b.meta?.order ?? Number.MAX_SAFE_INTEGER;
      return ao - bo;
    });

    setEntries(resolved);
  } catch (err) {
    console.error("Banner load error:", err);
    setEntries([]);
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    // reload when role/orientation changes
    setCurrent(0);
    loadFromS3();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, orientation]);

  // autoplay timer
  useEffect(() => {
    if (!autoPlay) return;

    // determine duration: use meta.defaultDurationMs if exists
    const finalDuration =metaFile?.defaultDurationMs ?? durationMs ?? DEFAULT_DURATION;


    if (entries && entries.length > 1) {
      timerRef.current = window.setInterval(() => {
        setCurrent((c) => (c + 1) % entries.length);
      }, finalDuration);
    }

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [entries, autoPlay, durationMs]);

  const goPrev = () => {
    if (!entries || entries.length === 0) return;
    setCurrent((c) => (c - 1 + entries.length) % entries.length);
  };

  const goNext = () => {
    if (!entries || entries.length === 0) return;
    setCurrent((c) => (c + 1) % entries.length);
  };

  const onDotClick = (idx: number) => {
    setCurrent(idx);
  };

  // overlay position -> style helper
  const overlayStyle = (pos?: BannerMetaItem["overlayPosition"]) => {
    const base = {
      position: "absolute" as const,
      zIndex: 4,
      maxWidth: "70%",
      color: "#fff",
      textShadow: "0 1px 6px rgba(0,0,0,0.6)",
      display: "flex",
      flexDirection: "column" as const,
      gap: 6,
    };

    switch (pos) {
      case "top-left":
        return { ...base, top: 16, left: 16, alignItems: "flex-start" };
      case "top-right":
        return { ...base, top: 16, right: 16, alignItems: "flex-end", textAlign: "right" };
      case "bottom-left":
        return { ...base, bottom: 16, left: 16, alignItems: "flex-start" };
      case "bottom-right":
        return { ...base, bottom: 16, right: 16, alignItems: "flex-end", textAlign: "right" };
      case "center":
      default:
        return {
          ...base,
          top: "50%",
          left: "50%",
          transform: "translate(-50%,-50%)",
          alignItems: "center",
          textAlign: "center",
        };
    }
  };

  // sizes
  const containerStyles: React.CSSProperties =
    orientation === "vertical"
      ? { width: `${widthPct}%`, height: heightPx ?? 420, position: "relative", overflow: "hidden",  }
      : { width: `${widthPct}%`, height: heightPx ?? 220, position: "relative", overflow: "hidden", };

  if (loading) {
  return (
    <Box sx={{ ...containerStyles }}>
      <Skeleton
        variant="rectangular"
        width="100%"
        height="100%"
        sx={{ borderRadius: 2 }}
      />
    </Box>
  );
  }


  if (!entries || entries.length === 0) {
    return (
      <Box sx={{ ...containerStyles, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Typography>No banners available</Typography>
      </Box>
    );
  }

  const active = entries[current];

  return (
    <Box
      ref={containerRef}
      className={className}
      sx={{
        ...containerStyles,
        backgroundColor: theme.palette.background.default,
      }}
      onMouseEnter={() => {
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
      }}
      onMouseLeave={() => {
        // restart autoplay if enabled
        if (autoPlay && entries.length > 1) {
          const finalDuration = durationMs ?? DEFAULT_DURATION;
          timerRef.current = window.setInterval(() => {
            setCurrent((c) => (c + 1) % entries.length);
          }, finalDuration);
        }
      }}
    >
      {/* Image */}
      <Box
  component="img"
  src={active.url}
  alt={active.key}
  onClick={() => handleBannerClick(active?.meta?.link)}
  tabIndex={active?.meta?.link ? 0 : -1}
  onKeyDown={(e) => {
    if (e.key === "Enter") handleBannerClick(active?.meta?.link);
  }}
  sx={{
    width: "100%",
    height: "100%",
    objectFit: "cover",
    cursor: active?.meta?.link ? "pointer" : "default",
  }}
/>


      {/* overlay (meta-driven) */}
      {active?.meta && (
        <Box sx={overlayStyle(active.meta.overlayPosition)}>
          {active.meta.title && (
            <Typography variant={orientation === "vertical" ? "h6" : "h5"} sx={{ fontWeight: 700 }}>
              {active.meta.title}
            </Typography>
          )}
          {active.meta.subtitle && (
            <Typography variant="body2" sx={{ opacity: 0.95 }}>
              {active.meta.subtitle}
            </Typography>
          )}
          {active.meta.button && (
            <Box sx={{ mt: 1 }}>
              <Button
  variant="contained"
  onClick={(e) => {
    e.stopPropagation(); // 🛑 stop banner click

    const u = active.meta!.button!.url;
    if (!u) return;

    window.open(u, "_blank", "noopener,noreferrer"); // ✅ always new tab
  }}
>
  {active.meta.button.label}
</Button>
            </Box>
          )}
        </Box>
      )}

      {/* arrows */}
      {showArrows && entries.length > 1 && (
        <>
          <IconButton
            onClick={goPrev}
            sx={{
              position: "absolute",
              top: "50%",
              left: 8,
              transform: "translateY(-50%)",
              zIndex: 5,
              bgcolor: "rgba(0,0,0,0.35)",
              color: "#fff",
              "&:hover": { bgcolor: "rgba(0,0,0,0.5)" },
            }}
            size="small"
          >
            <ArrowBackIosNewIcon fontSize="small" />
          </IconButton>

          <IconButton
            onClick={goNext}
            sx={{
              position: "absolute",
              top: "50%",
              right: 8,
              transform: "translateY(-50%)",
              zIndex: 5,
              bgcolor: "rgba(0,0,0,0.35)",
              color: "#fff",
              "&:hover": { bgcolor: "rgba(0,0,0,0.5)" },
            }}
            size="small"
          >
            <ArrowForwardIosIcon fontSize="small" />
          </IconButton>
        </>
      )}

      {/* dots */}
      {showDots && entries.length > 1 && (
        <Box
          sx={{
            position: "absolute",
            bottom: 8,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            gap: 0.6,
            zIndex: 5,
          }}
        >
          {entries.map((_, idx) => (
            <Box
              key={idx}
              onClick={() => onDotClick(idx)}
              sx={{
                width: current === idx ? 12 : 8,
                height: current === idx ? 12 : 8,
                borderRadius: "50%",
                bgcolor: current === idx ? "#fff" : "rgba(255,255,255,0.6)",
                cursor: "pointer",
                transition: "all .2s",
              }}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default Banner;
