import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Container, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Select, MenuItem, Button } from '@mui/material';

const adminEmails = ['your-admin-email@example.com']; // Replace with actual admin emails

export default function Admin() {
  const { currentUser } = useAuth();
  const [issues, setIssues] = useState([]);

  useEffect(() => {
    if (!currentUser || !adminEmails.includes(currentUser.email)) return;
    const unsubscribe = onSnapshot(collection(db, 'issues'), (snapshot) => {
      setIssues(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, [currentUser]);

  const updateStatus = async (id, status) => {
    await updateDoc(doc(db, 'issues', id), { status });
  };

  if (!currentUser || !adminEmails.includes(currentUser.email)) {
    return <Container><Typography>Access Denied. Admin only.</Typography></Container>;
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>Admin Panel</Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {issues.map((issue) => (
              <TableRow key={issue.id}>
                <TableCell>{issue.title}</TableCell>
                <TableCell>
                  <Select value={issue.status} onChange={(e) => updateStatus(issue.id, e.target.value)}>
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="resolved">Resolved</MenuItem>
                  </Select>
                </TableCell>
                <TableCell>
                  <Button variant="outlined" size="small">Escalate</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
}