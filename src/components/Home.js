import React, { useState } from 'react';
import { Container, Typography, Button, Paper } from '@mui/material';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase';
import IssueForm from './IssueForm';
import IssueList from './IssueList';
export default function Home() {
  const [showForm, setShowForm] = useState(false);
  console.log('Form closed');

  const handleFormSubmit = async (data) => {
    try {
      let imageUrl = '';
      if (data.image) {
        const imageRef = ref(storage, `images/${Date.now()}_${data.image.name}`);
        await uploadBytes(imageRef, data.image);
        imageUrl = await getDownloadURL(imageRef);
      }

      await addDoc(collection(db, 'issues'), {
        title: data.title,
        description: data.description,
        category: data.category,
        imageUrl,
        status: 'pending',
        timestamp: serverTimestamp(),
      });

      console.log('Issue saved to Firestore!');
    } catch (error) {
      console.error('Error saving issue:', error);
      alert('Failed to save issue: ' + error.message);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 5 }}>
      <Typography variant="h3" gutterBottom sx={{ mb: 3 }}>
        Fix My City
      </Typography>

      <Button
        variant="contained"
        onClick={() => setShowForm(!showForm)}
        sx={{ mb: 3 }}
      >
        {showForm ? 'Hide Form' : 'Report an Issue'}
      </Button>

      {showForm && <IssueForm onSubmitCallback={handleFormSubmit} />}

      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Reported Issues
        </Typography>
        <IssueList />
      </Paper>
    </Container>
  );
}