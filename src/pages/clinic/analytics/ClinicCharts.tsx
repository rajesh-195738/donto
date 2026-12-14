import { Container, Typography, Box,CssBaseline  } from '@mui/material';
const SIDEBAR_WIDTH = 72;
const APPBAR = 28;
export default function ClinicCharts({ hasError }: { hasError: boolean }) {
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
            Oops! Charts are currently unavailable.
          </Typography>
          <Typography variant="body1" style={{ marginBottom: '30px' }}>
            We're currently upgrading the charts page. Please check back soon for better insights!
          </Typography>
        </Box>
      ) : (
        <>
          <Typography
            variant="h4"
            align="left"
            gutterBottom
            style={{ marginBottom: '20px', color: '#ffffff' }}
          >
            Charts
          </Typography>
          {/* Add the actual charts content here */}
        </>
      )}
    </Container>
    </Box>
    </>
  );
}
