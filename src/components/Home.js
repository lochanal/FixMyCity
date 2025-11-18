import React, { useState, useEffect } from 'react';
import { Container, Typography, Button, Box } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import IssueForm from './IssueForm';
import IssueList from './IssueList';

export default function Home() {
  const { currentUser, login, logout } = useAuth();
  const [showForm, setShowForm] = useState(false);

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>Fix My City</Typography>
      <Box sx={{ mb: 2 }}>
        {currentUser ? (
          <>
            <Typography>Welcome, {currentUser.displayName}!</Typography>
            <Button onClick={logout} variant="outlined">Logout</Button>
          </>
        ) : (
          <Button onClick={login} variant="contained">Login with Google (Optional)</Button>
        )}
      </Box>
      <Button onClick={() => setShowForm(!showForm)} variant="contained" sx={{ mb: 2 }}>
        {showForm ? 'Hide' : 'Report an Issue'}
      </Button>
      {showForm && <IssueForm />}
      <IssueList />
    </Container>
  );
}