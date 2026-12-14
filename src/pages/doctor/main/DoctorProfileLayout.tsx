import { Outlet } from "react-router-dom";
import { Box } from "@mui/material";

const DoctorProfileLayout = () => {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundColor: "#f8fafc",
      }}
    >
      <Outlet />
    </Box>
  );
};

export default DoctorProfileLayout;
