import React from 'react';
import { Alert, Box, Paper, Typography } from '@mui/material';

const PlaceholderPage = ({ title, description }) => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        {title}
      </Typography>
      <Paper sx={{ p: 3 }}>
        <Typography variant="body1" paragraph>
          {description}
        </Typography>
        <Alert severity="info">
          This section is now wired into the app and ready for full feature work.
        </Alert>
      </Paper>
    </Box>
  );
};

export default PlaceholderPage;
