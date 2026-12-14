import {
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
} from "@mui/material";
import { ReactNode } from "react";

interface GlassTableProps {
  headers: string[];
  children: ReactNode;
}

const GlassTable = ({ headers, children }: GlassTableProps) => {
  return (
    <TableContainer
      component={Paper}
      sx={{
        borderRadius: "16px",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        backgroundColor: "rgba(255,255,255,0.85)",
        border: "1px solid rgba(0,0,0,0.06)",
        boxShadow: "0 12px 30px rgba(0,0,0,0.08)",
        overflow: "hidden",
      }}
    >
      <Table>
        <TableHead>
          <TableRow
            sx={{
              backgroundColor: "rgba(255,255,255,0.9)",
              borderBottom: "1px solid rgba(0,0,0,0.06)",
            }}
          >
            {headers.map((header, idx) => (
              <TableCell
                key={idx}
                sx={{
                  fontWeight: 700,
                  color: "#1e293b",
                  fontSize: "0.85rem",
                }}
              >
                {header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>

        <TableBody>
          {children}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default GlassTable;
