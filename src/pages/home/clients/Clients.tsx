import { Container, Typography, Grid, Card, CardContent } from '@mui/material';

export default function Clients() {
  return (
    <Container maxWidth="md" style={{ marginTop: '40px', padding: '40px', backgroundColor: '#f9f9f9' }}>
      <Typography variant="h3" align="center" gutterBottom style={{ color: '#202020' }}>
        Our Clients
      </Typography>

      <Typography variant="body1" align="center" paragraph style={{ color: '#333', lineHeight: 1.6 }}>
        As a new company, we are excited to build relationships with various clients in the future. 
        We aim to partner with businesses that share our vision for innovation and excellence.
      </Typography>

      <Grid container spacing={4} justifyContent="center">
        {/* Placeholder for future clients */}
        <Grid item xs={12} sm={6} md={4}>
          <Card elevation={3} style={{ textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h5" style={{ color: '#202020' }}>
                Future Client 1
              </Typography>
              <Typography variant="body2" style={{ color: '#555' }}>
                Industry: Tech
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card elevation={3} style={{ textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h5" style={{ color: '#202020' }}>
                Future Client 2
              </Typography>
              <Typography variant="body2" style={{ color: '#555' }}>
                Industry: Healthcare
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card elevation={3} style={{ textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h5" style={{ color: '#202020' }}>
                Future Client 3
              </Typography>
              <Typography variant="body2" style={{ color: '#555' }}>
                Industry: Finance
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Typography variant="body2" align="center" paragraph style={{ color: '#555', marginTop: '40px' }}>
        We look forward to collaborating with diverse clients and delivering outstanding solutions tailored to their needs.
      </Typography>
    </Container>
  );
}
