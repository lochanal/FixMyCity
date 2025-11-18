import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { Card, CardContent, Typography, Box, Chip } from '@mui/material';

export default function IssueList() {
  const [issues, setIssues] = useState([]);

  useEffect(() => {
    const q = query(collection(db, 'issues'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setIssues(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, []);

  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h5" gutterBottom>Reported Issues</Typography>
      {issues.map((issue) => (
        <Card key={issue.id} sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6">{issue.title}</Typography>
            <Typography>{issue.description}</Typography>
            <Typography>Category: {issue.category}</Typography>
            <Chip label={issue.status} color={issue.status === 'resolved' ? 'success' : 'warning'} />
            {issue.imageUrl && <img src={issue.imageUrl} alt="Issue" style={{ maxWidth: '100%', height: 'auto' }} />}
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}