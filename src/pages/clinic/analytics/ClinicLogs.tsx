import { Container, Typography, Box,CssBaseline } from '@mui/material';
const SIDEBAR_WIDTH = 72;
const APPBAR = 28;
export default function ClinicLogs({ hasError }: { hasError: boolean }) {
  return (
     <>
                         <CssBaseline /> {/* optional but helps normalize spacing */}
                         <Box
                           sx={{
                             ml: `${SIDEBAR_WIDTH}px`,                // push content right of sidebar
                             width: `calc(100% - ${SIDEBAR_WIDTH}px)`, // use full remaining width
                             pt: `${APPBAR}px`,
                             minHeight: '100vh',
                           }}
                         >
                   <Container maxWidth={false} style={{ marginTop: "30px", padding: "10px", borderRadius: "12px" }}>
      {hasError ? (
        <Box
          textAlign="center"
          style={{
            padding: '50px 20px',
          }}
        >
          <Typography
            variant="h1"
            style={{
              fontSize: '6rem',
              fontWeight: 700,
              color: '#f44336',
              marginBottom: '20px',
            }}
          >
            404
          </Typography>
          <Typography
            variant="h5"
            style={{
              marginBottom: '20px',
            }}
          >
            Oops! Logs are currently unavailable.
          </Typography>
          <Typography variant="body1" style={{ marginBottom: '30px' }}>
            The logs page is under maintenance and will be back shortly. Thank you for your patience!
          </Typography>
        </Box>
      ) : (
        <>
          <Typography
            variant="h4"
            align="left"
            gutterBottom
            style={{ marginBottom: '20px', color: '#ffffff' }}>
            Logs
          </Typography>
          {/* Add the actual logs content here */}
        </>
      )}
    </Container>
    </Box>
    </>
  );
}
