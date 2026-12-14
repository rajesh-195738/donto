import { Container, Typography, Box } from '@mui/material';

export default function DoctorSettings({ hasError }: { hasError: boolean }) {
  return (
    <Container maxWidth="lg" style={{ marginTop: '30px', padding: '10px', background: '#20202', borderRadius: '12px' }}>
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
            Oops! This page is currently unavailable.
          </Typography>
          <Typography variant="body1" style={{ marginBottom: '30px' }}>
            We're currently upgrading the settings page to serve you better. 
            Please check back soon!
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
            Settings
          </Typography>
          {/* Add the actual settings content here */}
        </>
      )}
    </Container>
  );
}
