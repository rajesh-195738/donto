import React, { useEffect, useRef, useState } from "react";
import {
  Box,
  Typography,
  Chip,
  Alert,
  CssBaseline,
  IconButton,
  Card,
  CardContent,
  CardMedia,
  FormControl,
  Select,
  MenuItem,
} from "@mui/material";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import Skeleton from "@mui/material/Skeleton";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { get } from "aws-amplify/api";


dayjs.extend(relativeTime);

/* ================= TYPES ================= */

interface NewsArticle {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  publishedAt: string;
  url: string;
}
interface NewsApiResponse {
  articles: {
    title: string;
    description: string;
    urlToImage: string;
    publishedAt: string;
    url: string;
  }[];
}

const NEWS_FIELDS = [
  "All",
  "Implantology",
  "Orthodontics",
  "Endodontics",
  "Prosthodontics",
  "Periodontics",
  "Oral Surgery",
  "Pediatric Dentistry",
  "Dental Research",
];
const NoNewsState = ({ field }: { field: string }) => (
  <Box
    sx={{
      textAlign: "center",
      py: 6,
      color: "text.secondary",
    }}
  >
    <Typography variant="h6" fontWeight={600}>
      No news available
    </Typography>

    <Typography variant="body2" sx={{ mt: 1 }}>
      We couldn’t find recent articles for{" "}
      <strong>{field}</strong>.
    </Typography>

    <Typography variant="body2" sx={{ mt: 0.5 }}>
      Try selecting another field or check back later.
    </Typography>
  </Box>
);

/* ---------------- SKELETON ---------------- */

const DentalNewsSkeleton = () => (
  <Box sx={{ display: "flex", gap: 2, overflowX: "auto", pb: 1 }}>
    {Array.from({ length: 5 }).map((_, i) => (
      <Card key={i} sx={{ minWidth: 320, borderRadius: 2 }}>
        <Skeleton variant="rectangular" height={160} />
        <CardContent>
          <Skeleton width="40%" />
          <Skeleton />
          <Skeleton />
          <Skeleton width="60%" />
        </CardContent>
      </Card>
    ))}
  </Box>
);

/* ================= COMPONENT ================= */

const DentalNews: React.FC = () => {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedField, setSelectedField] = useState("All");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const scrollLeft = () => {
    scrollRef.current?.scrollBy({ left: -320, behavior: "smooth" });
  };

  const scrollRight = () => {
    scrollRef.current?.scrollBy({ left: 320, behavior: "smooth" });
  };

useEffect(() => {
  const fetchDentalNews = async () => {
    try {
      setLoading(true);
      setError(null);

      const restOperation = get({
        apiName: "dentalnewsapi",
        path: "/dental-news",
        options: {
          queryParams: {
            field: selectedField,
          },
        },
      });

      const { body } = await restOperation.response;
      const raw = await body.json();
      const data = raw as unknown as NewsApiResponse;
      const articles: NewsArticle[] = data.articles
        .filter((a: any) => a.title && a.description && a.urlToImage)
        .map((a: any, index: number) => ({
          id: a.url || index.toString(),
          title: a.title,
          description: a.description,
          imageUrl: a.urlToImage,
          category: selectedField,
          publishedAt: a.publishedAt,
          url: a.url,
        }));

      setNews(articles);
    } catch (err) {
      console.error(err);
      setError("Failed to load dental news");
    } finally {
      setLoading(false);
    }
  };

  fetchDentalNews();
}, [selectedField]);

  return (
    <>
      <CssBaseline />

      <Box sx={{ mt: 4 }}>
       {/* HEADER ROW */}
<Box
  sx={{
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    mb: 2,
    gap: 2,
    flexWrap: "wrap", // 👈 important for mobile
  }}
>
  {/* LEFT SIDE – TITLE */}
  <Box>
    <Typography variant="h5" fontWeight={700}>
      Dental News & Updates
    </Typography>
    <Typography variant="body2" color="text.secondary">
      Latest dental conferences, research, and industry highlights
    </Typography>
  </Box>

  {/* RIGHT SIDE – FILTER */}
  <FormControl size="small" sx={{ minWidth: 220 }}>
    <Select
      value={selectedField}
      onChange={(e) => setSelectedField(e.target.value)}
    >
      {NEWS_FIELDS.map((field) => (
        <MenuItem key={field} value={field}>
          {field}
        </MenuItem>
      ))}
    </Select>
  </FormControl>
</Box>

       

        {error && <Alert severity="error">{error}</Alert>}

        {loading ? (
  <DentalNewsSkeleton />
) : news.length === 0 ? (
  <NoNewsState field={selectedField} />
) : (
  <Box sx={{ position: "relative" }}>
            <IconButton
              onClick={scrollLeft}
              sx={{
                position: "absolute",
                top: "45%",
                left: -16,
                zIndex: 2,
                bgcolor: "#fff",
              }}
            >
              <ArrowBackIosNewIcon fontSize="small" />
            </IconButton>

            <Box
              ref={scrollRef}
              sx={{
                display: "flex",
                gap: 2,
                overflowX: "auto",
                pb: 1,
                "&::-webkit-scrollbar": { display: "none" },
              }}
            >
              {news.map((item) => (
                <Card
                  key={item.id}
                  sx={{ minWidth: 320, cursor: "pointer" }}
                  onClick={() =>
                    window.open(item.url, "_blank", "noopener,noreferrer")
                  }
                >
                  <CardMedia
                    component="img"
                    height="160"
                    image={item.imageUrl}
                  />
                  <CardContent>
                    <Chip
                      label={item.category}
                      size="small"
                      sx={{ mb: 1 }}
                    />
                    <Typography fontWeight={600} noWrap>
                      {item.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mt: 0.5 }}
                    >
                      {item.description}
                    </Typography>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 0.5,
                        mt: 1,
                        fontSize: 12,
                      }}
                    >
                      <AccessTimeIcon sx={{ fontSize: 14 }} />
                      {dayjs(item.publishedAt).fromNow()}
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>

            <IconButton
              onClick={scrollRight}
              sx={{
                position: "absolute",
                top: "45%",
                right: -16,
                zIndex: 2,
                bgcolor: "#fff",
              }}
            >
              <ArrowForwardIosIcon fontSize="small" />
            </IconButton>
          </Box>
        )}
      </Box>
    </>
  );
};

export default DentalNews;
