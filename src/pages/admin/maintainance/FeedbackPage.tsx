import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Card,
  Chip,
  Container,
  Divider,
  Grid,
  InputAdornment,
  Paper,
  Rating,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import FeedbackOutlinedIcon from "@mui/icons-material/FeedbackOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import { generateClient } from "aws-amplify/api";
import * as queries from "../../../graphql/queries.js";

type SoftwareFeedback = {
  id: string;
  userId?: string | null;
  userName?: string | null;
  userType?: string | null;
  overall?: number | null;
  likeMost?: string | null;
  improve?: string | null;
};

const client = generateClient({ authMode: "userPool" });

function SummaryCard({
  title,
  value,
  icon,
  description,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  description: string;
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        height: "100%",
        borderRadius: 3,
        border: "1px solid #e5e7eb",
        bgcolor: "#fff",
        boxShadow: "0 1px 3px rgba(15, 23, 42, 0.03)",
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Box>
          <Typography sx={{ fontSize: 13, color: "#64748b", fontWeight: 600 }}>
            {title}
          </Typography>
          <Typography
            sx={{
              mt: 0.75,
              fontSize: 27,
              lineHeight: 1.2,
              fontWeight: 750,
              color: "#1e293b",
            }}
          >
            {value}
          </Typography>
          <Typography sx={{ mt: 0.5, fontSize: 12, color: "#94a3b8" }}>
            {description}
          </Typography>
        </Box>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2.5,
            display: "grid",
            placeItems: "center",
            bgcolor: "#eff6ff",
            color: "#2563eb",
          }}
        >
          {icon}
        </Box>
      </Stack>
    </Paper>
  );
}

export default function FeedBackPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<SoftwareFeedback[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const fetchFeedback = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      let items: SoftwareFeedback[] = [];
      let nextToken: string | null | undefined = undefined;

      do {
        const res: any = await client.graphql({
          query: queries.listSoftwareFeedbacks,
          variables: {
            limit: 1000,
            nextToken,
          },
          authMode: "userPool",
        });

        const page = res?.data?.listSoftwareFeedbacks;
        items = items.concat(page?.items ?? []);
        nextToken = page?.nextToken;
      } while (nextToken);

      setData(items.filter((item) => item && item.id));
    } catch (err) {
      console.error("Admin feedback fetch error", err);
      setError("Unable to load software feedback. Please check your Admin read permissions and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchFeedback();
  }, [fetchFeedback]);

  const averageRating = useMemo(() => {
    const ratings = data
      .map((item) => Number(item.overall))
      .filter((rating) => Number.isFinite(rating) && rating > 0);

    if (!ratings.length) return "—";
    return (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1);
  }, [data]);

  const filteredFeedback = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return data;

    return data.filter((item) =>
      [
        item.userName,
        item.userType,
        item.userId,
        item.likeMost,
        item.improve,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [data, search]);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f8fafc", pt: "28px", pb: "40px" }}>
      <Container maxWidth={false} sx={{ px: { xs: 2, md: 4 } }}>
        <Box sx={{ mb: 3 }}>
          <Typography
            sx={{
              fontSize: 22,
              fontWeight: 750,
              color: "#1e293b",
              letterSpacing: "-0.3px",
            }}
          >
            Software Feedback
          </Typography>
          <Typography sx={{ mt: 0.5, fontSize: 13, color: "#64748b" }}>
            Review feedback submitted by clinics and doctors
          </Typography>
        </Box>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={4}>
            {loading ? (
              <Skeleton variant="rounded" height={116} />
            ) : (
              <SummaryCard
                title="Total Feedback"
                value={data.length}
                description="All submitted feedback"
                icon={<FeedbackOutlinedIcon />}
              />
            )}
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            {loading ? (
              <Skeleton variant="rounded" height={116} />
            ) : (
              <SummaryCard
                title="Average Rating"
                value={averageRating}
                description="Average overall rating"
                icon={<StarRoundedIcon />}
              />
            )}
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            {loading ? (
              <Skeleton variant="rounded" height={116} />
            ) : (
              <SummaryCard
                title="Unique Users"
                value={new Set(data.map((item) => item.userId).filter(Boolean)).size}
                description="Users who submitted feedback"
                icon={<GroupsOutlinedIcon />}
              />
            )}
          </Grid>
        </Grid>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 2.5 },
            mb: 2.5,
            borderRadius: 3,
            border: "1px solid #e5e7eb",
            bgcolor: "#fff",
          }}
        >
          <TextField
            fullWidth
            size="small"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, user type, user ID or feedback..."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon sx={{ color: "#94a3b8" }} />
                </InputAdornment>
              ),
            }}
            sx={{
              maxWidth: { xs: "100%", md: 520 },
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                bgcolor: "#fff",
              },
            }}
          />
          <Typography sx={{ mt: 1.25, fontSize: 12, color: "#94a3b8" }}>
            Showing {filteredFeedback.length} of {data.length} feedback entries
          </Typography>
        </Paper>

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2.5, borderRadius: 2 }}
            action={
              <Typography
                component="button"
                onClick={() => void fetchFeedback()}
                sx={{
                  border: 0,
                  bgcolor: "transparent",
                  color: "inherit",
                  cursor: "pointer",
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                Retry
              </Typography>
            }
          >
            {error}
          </Alert>
        )}

        {loading ? (
          <Stack spacing={2}>
            {[1, 2, 3].map((item) => (
              <Skeleton key={item} variant="rounded" height={210} />
            ))}
          </Stack>
        ) : filteredFeedback.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              py: 7,
              px: 3,
              textAlign: "center",
              borderRadius: 3,
              border: "1px solid #e5e7eb",
              bgcolor: "#fff",
            }}
          >
            <FeedbackOutlinedIcon sx={{ fontSize: 42, color: "#cbd5e1", mb: 1 }} />
            <Typography sx={{ fontWeight: 700, color: "#334155" }}>
              {data.length === 0 ? "No feedback submitted yet" : "No matching feedback"}
            </Typography>
            <Typography sx={{ mt: 0.5, fontSize: 13, color: "#94a3b8" }}>
              {data.length === 0
                ? "Feedback submitted by users will appear here."
                : "Try a different search term."}
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={2}>
            {filteredFeedback.map((feedback) => {
              const displayName = feedback.userName?.trim() || "Unknown user";
              const rating = Number(feedback.overall ?? 0);

              return (
                <Grid item xs={12} key={feedback.id}>
                  <Card
                    elevation={0}
                    sx={{
                      p: { xs: 2, sm: 2.5 },
                      borderRadius: 3,
                      border: "1px solid #e5e7eb",
                      bgcolor: "#fff",
                      boxShadow: "0 1px 3px rgba(15, 23, 42, 0.03)",
                    }}
                  >
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      alignItems={{ xs: "flex-start", sm: "center" }}
                      justifyContent="space-between"
                      spacing={1.5}
                    >
                      <Stack direction="row" alignItems="center" spacing={1.5}>
                        <Avatar
                          sx={{
                            width: 42,
                            height: 42,
                            bgcolor: "#eff6ff",
                            color: "#2563eb",
                          }}
                        >
                          <PersonOutlineIcon />
                        </Avatar>
                        <Box>
                          <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#1e293b" }}>
                            {displayName}
                          </Typography>
                          <Typography sx={{ fontSize: 12, color: "#64748b" }}>
                            {feedback.userType || "User"}
                          </Typography>
                        </Box>
                      </Stack>
                      <Stack
                        direction="row"
                        alignItems="center"
                        spacing={1}
                        flexWrap="wrap"
                        useFlexGap
                      >
                        <Chip
                          label={`User ID: ${feedback.userId || "—"}`}
                          size="small"
                          sx={{
                            maxWidth: { xs: "100%", sm: 260 },
                            bgcolor: "#f1f5f9",
                            color: "#475569",
                            fontSize: 11,
                          }}
                        />
                        <Chip
                          label={Number.isFinite(rating) && rating > 0 ? `${rating} / 5` : "Not rated"}
                          size="small"
                          sx={{
                            bgcolor: "#eff6ff",
                            color: "#1d4ed8",
                            fontWeight: 700,
                          }}
                        />
                      </Stack>
                    </Stack>

                    <Divider sx={{ my: 2, borderColor: "#eef2f7" }} />

                    <Box sx={{ mb: 2 }}>
                      <Typography sx={{ fontSize: 12, color: "#64748b", fontWeight: 600, mb: 0.5 }}>
                        Overall rating
                      </Typography>
                      <Rating
                        value={Number.isFinite(rating) ? Math.min(5, Math.max(0, rating)) : 0}
                        readOnly
                        precision={0.5}
                      />
                    </Box>

                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <Box
                          sx={{
                            height: "100%",
                            p: 2,
                            borderRadius: 2,
                            bgcolor: "#f8fafc",
                            border: "1px solid #eef2f7",
                          }}
                        >
                          <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#475569", mb: 0.75 }}>
                            Liked most
                          </Typography>
                          <Typography sx={{ fontSize: 13, color: "#334155", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                            {feedback.likeMost?.trim() || "No response provided"}
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Box
                          sx={{
                            height: "100%",
                            p: 2,
                            borderRadius: 2,
                            bgcolor: "#f8fafc",
                            border: "1px solid #eef2f7",
                          }}
                        >
                          <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#475569", mb: 0.75 }}>
                            Needs improvement
                          </Typography>
                          <Typography sx={{ fontSize: 13, color: "#334155", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                            {feedback.improve?.trim() || "No response provided"}
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Container>
    </Box>
  );
}
