import React from 'react';
import { Container, Typography, Grid, Card, CardContent, CardMedia } from '@mui/material';

const About: React.FC = () => {
  return (
    <Container
      maxWidth="md"
      sx={{
        mt: 8,
        py: 6,
        backgroundColor: '#f5f5f5',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
        borderRadius: 2,
      }}
    >
      <Typography variant="h3" align="center" gutterBottom sx={{ color: '#1a1a1a', fontWeight: 'bold' }}>
        About Our Company
      </Typography>

      <Typography
        variant="body1"
        align="center"
        paragraph
        sx={{ color: '#555', fontSize: '1.1rem', lineHeight: 1.8, maxWidth: '800px', mx: 'auto' }}
      >
        Established in 2024, we are an amazing software company committed to providing top-notch solutions to our clients.
        Our expertise spans across various domains, including web development, product development, cloud management, and
        more.
      </Typography>

      <Typography variant="h4" align="center" gutterBottom sx={{ color: '#1a1a1a', fontWeight: 'bold', mt: 6 }}>
        Our Services
      </Typography>

      <Grid container spacing={4} justifyContent="center">
        {[
          { title: 'Web Development', icon: '🌐', image: '/images/web-dev.jpg' },
          { title: 'Product Development', icon: '📦', image: '/images/product-dev.jpg' },
          { title: 'Cloud Management', icon: '☁️', image: '/images/cloud.jpg' },
        ].map((service, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card
              sx={{
                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-10px)',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
                },
                borderRadius: 2,
              }}
            >
              <CardMedia
                component="img"
                height="180"
                image={service.image}
                alt={service.title}
                sx={{ borderTopLeftRadius: 'inherit', borderTopRightRadius: 'inherit' }}
              />
              <CardContent sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="h5" sx={{ color: '#1a1a1a', fontWeight: 'bold' }}>
                  {service.icon} {service.title}
                </Typography>
                <Typography variant="body2" sx={{ color: '#666', mt: 2 }}>
                  We provide exceptional {service.title.toLowerCase()} services tailored to meet your needs.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Typography variant="h4" align="center" gutterBottom sx={{ color: '#1a1a1a', fontWeight: 'bold', mt: 6 }}>
        Global Network
      </Typography>

      <Typography
        variant="body1"
        align="center"
        paragraph
        sx={{ color: '#555', fontSize: '1.1rem', lineHeight: 1.8, maxWidth: '800px', mx: 'auto' }}
      >
        We have established a robust network with partners in China, Malaysia, Hong Kong, and Sri Lanka. Our global presence
        allows us to bring diverse insights and expertise to our clients.
      </Typography>

      <Typography variant="h4" align="center" gutterBottom sx={{ color: '#1a1a1a', fontWeight: 'bold', mt: 6 }}>
        Our Vision for India
      </Typography>

      <Typography
        variant="body1"
        align="center"
        paragraph
        sx={{ color: '#555', fontSize: '1.1rem', lineHeight: 1.8, maxWidth: '800px', mx: 'auto' }}
      >
        We are excited to expand our reach to India, where we aim to create a significant impact by delivering exceptional
        services tailored to meet the unique needs of our clients. Our goal is to foster innovation and drive success for
        businesses across the region.
      </Typography>
    </Container>
  );
};

export default About;
