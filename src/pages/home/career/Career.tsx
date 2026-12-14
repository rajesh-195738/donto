import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Divider,
} from '@mui/material';

export default function Career() {
  return (
    <div style={{ flex: '1', marginTop: '40px' }}>
      <Container maxWidth="md" style={{ padding: '40px', backgroundColor: '#f9f9f9', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)', borderRadius: '8px'  }}>
        <Typography variant="h3" align="center" gutterBottom style={{ color: '#202020' }}>
          Join Our Team
        </Typography>

        <Typography variant="body1" align="center" paragraph style={{ color: '#333', lineHeight: 1.6 }}>
          At our company, we believe in fostering a collaborative and innovative work environment. We are constantly looking for talented individuals to join our growing team.
        </Typography>

        <Typography variant="h4" align="center" gutterBottom style={{ color: '#202020', marginTop: '40px' }}>
          Current Job Openings
        </Typography>

        <Grid container spacing={4} justifyContent="center">
          {[
            {
              title: 'Software Engineer',
              description: 'Responsible for developing high-quality software solutions.',
              requirements: 'Experience in React, Node.js, and PostgreSQL.',
            },
            {
              title: 'Project Manager',
              description: 'Oversee project development and ensure timely delivery.',
              requirements: 'Proven experience in project management. Team Managment',
            },
            {
              title: 'UX/UI Designer',
              description: 'Design user-friendly interfaces and experiences.',
              requirements: 'Strong portfolio and experience with design tools.',
            },
          ].map((job, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card elevation={3}>
                <CardContent style={{ textAlign: 'center' }}>
                  <Typography variant="h5" style={{ color: '#202020', fontWeight: 'bold' }}>
                    {job.title}
                  </Typography>
                  <Divider style={{ margin: '10px 0' }} />
                  <Typography variant="body2" style={{ color: '#555', margin: '10px 0' }}>
                    {job.description}
                  </Typography>
                  <Typography variant="body2" style={{ color: '#999' }}>
                    Requirements: {job.requirements}
                  </Typography>
                  <Button
                    variant="contained"
                    type="button" // Optional: Specify type
                    sx={{
                      marginTop: '20px',
                      backgroundColor: '#202020',
                      color: '#fff', // Change text color for contrast
                      '&:hover': {
                      backgroundColor: '#333', // Darker shade on hover
                      },}} onClick={() => alert(`Applying for ${job.title}`)} // Replace with actual apply functionality
>
  Apply Now
</Button>

                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Typography variant="h4" align="center" gutterBottom style={{ color: '#202020', marginTop: '40px' }}>
          Ready to Make an Impact?
        </Typography>

        <Typography variant="body1" align="center" paragraph style={{ color: '#333', lineHeight: 1.6 }}>
          If you're interested in joining our team, please send your resume to{' '}
          <a href="mailto:careers@yourcompany.com">careers@yourcompany.com</a> or click the button below.
        </Typography>
        <Button
  variant="contained"
  type="button" // Optional: Specify type
  sx={{
    display: 'block',
    margin: '0 auto',
    marginTop: '20px',
    backgroundColor: '#202020',
    color: '#fff', // Change text color for contrast
    '&:hover': {
      backgroundColor: '#333', // Darker shade on hover
    },
  }}
  onClick={() => alert('Send us your resume!')} // Replace with actual functionality
>
  Send Us Your Resume
</Button>

      </Container>
    </div>
  );
}
