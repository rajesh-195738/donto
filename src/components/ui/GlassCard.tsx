import { Card, CardContent } from "@mui/material";
import { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  padding?: number;
}

const GlassCard = ({ children, padding = 3 }: GlassCardProps) => {
  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: "16px",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        backgroundColor: "rgba(255,255,255,0.85)",
        border: "1px solid rgba(0,0,0,0.06)",
        boxShadow: "0 12px 30px rgba(0,0,0,0.08)",
      }}
    >
      <CardContent sx={{ p: padding }}>
        {children}
      </CardContent>
    </Card>
  );
};

export default GlassCard;
