// ...existing code...
import React, { useState, useRef } from 'react';
import { 
  Container, Typography, Button, Paper, Snackbar, Alert, LinearProgress, Box,
  Fade, Grow, Chip
} from '@mui/material';
import { 
  AddCircleOutline, Cancel, CloudUpload, CheckCircle
} from '@mui/icons-material';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, uploadBytesResumable } from 'firebase/storage';
import { db, storage } from '../firebase';
import IssueForm from './IssueForm';
import IssueList from './IssueList';
// ...existing code...

export default function Home() {
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null); // percentage 0-100 or null
  const [snackbar, setSnackbar] = useState({ open: false, severity: 'success', message: '' });
  const uploadTaskRef = useRef(null);
  const timeoutRef = useRef(null);

  const toggleForm = () => {
    if (loading) return;
    setShowForm((prev) => !prev);
  };

  const cancelSubmission = () => {
    // Cancel upload if in progress
    if (uploadTaskRef.current) {
      try {
        uploadTaskRef.current.cancel();
      } catch (e) {
        console.log('Error canceling upload:', e);
      }
      uploadTaskRef.current = null;
    }
    
    // Clear timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    setLoading(false);
    setUploadProgress(null);
    setShowForm(true);
    setSnackbar({
      open: true,
      severity: 'info',
      message: 'Submission canceled',
    });
  };

  const handleFormSubmit = async (data) => {
    setLoading(true);
    setUploadProgress(null);
    uploadTaskRef.current = null;
    
    try {
      let imageUrl = '';

      if (data.image) {
        console.log('Starting image upload...');
        const imageRef = ref(storage, `images/${Date.now()}_${data.image.name}`);
        
        // Add timeout to prevent infinite loading
        const uploadPromise = new Promise((resolve, reject) => {
          const uploadTask = uploadBytesResumable(imageRef, data.image);
          uploadTaskRef.current = uploadTask;
          let hasResolved = false;
          
          // Timeout after 20 seconds
          timeoutRef.current = setTimeout(() => {
            if (!hasResolved) {
              hasResolved = true;
              uploadTask.cancel();
              reject(new Error('Upload timeout: Image upload took too long. Please check your internet connection and Firebase Storage rules.'));
            }
          }, 20000);

          uploadTask.on(
            'state_changed',
            (snapshot) => {
              if (snapshot.totalBytes) {
                const progress = Math.round(
                  (snapshot.bytesTransferred / snapshot.totalBytes) * 100
                );
                setUploadProgress(progress);
              }
            },
            (error) => {
              if (!hasResolved) {
                hasResolved = true;
                if (timeoutRef.current) {
                  clearTimeout(timeoutRef.current);
                  timeoutRef.current = null;
                }
                console.error('Upload error:', error);
                // Provide more specific error messages
                let errorMsg = 'Image upload failed. ';
                if (error.code === 'storage/unauthorized') {
                  errorMsg += 'Storage permission denied. Check Firebase Storage rules.';
                } else if (error.code === 'storage/canceled') {
                  errorMsg += 'Upload was canceled.';
                } else if (error.code === 'storage/unknown') {
                  errorMsg += 'Unknown storage error. Check your Firebase configuration.';
                } else {
                  errorMsg += error.message || 'Please try again.';
                }
                reject(new Error(errorMsg));
              }
            },
            async () => {
              if (!hasResolved) {
                hasResolved = true;
                if (timeoutRef.current) {
                  clearTimeout(timeoutRef.current);
                  timeoutRef.current = null;
                }
                try {
                  console.log('Upload complete, getting download URL...');
                  imageUrl = await getDownloadURL(uploadTask.snapshot.ref);
                  console.log('Image URL obtained:', imageUrl);
                  uploadTaskRef.current = null;
                  resolve();
                } catch (err) {
                  console.error('Error getting download URL:', err);
                  reject(new Error('Failed to get image URL: ' + (err.message || 'Unknown error')));
                }
              }
            }
          );
        });

        await uploadPromise;
      }

      console.log('Saving issue to Firestore...');
      
      // Add timeout for Firestore operation too
      const firestorePromise = addDoc(collection(db, 'issues'), {
        title: data.title,
        description: data.description,
        category: data.category,
        imageUrl,
        status: 'pending',
        timestamp: serverTimestamp(),
      }).then((result) => {
        // Clear timeout if Firestore succeeds
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        return result;
      });
      
      const timeoutPromise = new Promise((_, reject) => {
        timeoutRef.current = setTimeout(() => {
          reject(new Error('Firestore timeout: Saving issue took too long. Please check your internet connection and Firestore rules.'));
        }, 15000);
      });
      
      await Promise.race([firestorePromise, timeoutPromise]);
      
      console.log('Issue saved successfully');

      setSnackbar({
        open: true,
        severity: 'success',
        message: 'Issue submitted successfully!',
      });
      setShowForm(false); // Close form on success
    } catch (error) {
      console.error('Error saving issue:', error);
      console.error('Error details:', {
        code: error?.code,
        message: error?.message,
        stack: error?.stack
      });
      
      // Clear refs
      uploadTaskRef.current = null;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      
      setShowForm(true); // reopen form to let user retry
      
      // Provide user-friendly error messages
      let errorMessage = 'Failed to save issue. ';
      if (error?.code === 'storage/unauthorized') {
        errorMessage = 'Storage permission denied. Please check Firebase Storage rules.';
      } else if (error?.code === 'permission-denied') {
        errorMessage = 'Firestore permission denied. Please check Firestore security rules.';
      } else if (error?.message) {
        errorMessage = error.message;
      } else {
        errorMessage += 'Please check your internet connection and try again.';
      }
      
      setSnackbar({
        open: true,
        severity: 'error',
        message: errorMessage,
      });
    } finally {
      setLoading(false);
      setUploadProgress(null);
      uploadTaskRef.current = null;
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        py: 5,
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(circle at 20% 50%, rgba(120, 119, 198, 0.3), transparent 50%), radial-gradient(circle at 80% 80%, rgba(236, 72, 153, 0.3), transparent 50%)',
          pointerEvents: 'none',
        },
      }}
    >
      <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
        <Fade in timeout={600}>
          <Box sx={{ textAlign: 'center', mb: 5 }}>
            <Typography 
              variant="h2" 
              sx={{ 
                mb: 2,
                fontWeight: 800,
                fontSize: { xs: '2.5rem', md: '3.5rem' },
                background: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                textShadow: '0 2px 20px rgba(255, 255, 255, 0.3)',
              }}
            >
              Fix My City
            </Typography>
            <Typography 
              variant="h6" 
              sx={{ 
                color: 'rgba(255, 255, 255, 0.9)',
                fontWeight: 400,
                mb: 4,
              }}
            >
              Report issues in your community. Together we build a better city.
            </Typography>
          </Box>
        </Fade>

        <Grow in timeout={800}>
          <Box sx={{ mb: 4, textAlign: 'center' }}>
            <Button
              variant="contained"
              size="large"
              onClick={toggleForm}
              disabled={loading}
              startIcon={loading ? <CloudUpload /> : <AddCircleOutline />}
              sx={{
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
                background: loading 
                  ? 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)'
                  : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                },
                boxShadow: '0 8px 32px rgba(99, 102, 241, 0.4)',
              }}
            >
              {loading ? 'Submitting...' : showForm ? 'Hide Form' : 'Report an Issue'}
            </Button>
          </Box>
        </Grow>

        {(showForm || loading) && (
          <Fade in timeout={400}>
            <Paper 
              sx={{ 
                p: 4, 
                mb: 4,
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
              }}
            >
              {showForm && (
                <IssueForm
                  onSubmitCallback={handleFormSubmit}
                  submitting={loading}
                  onSubmitStart={() => setShowForm(false)}
                />
              )}
              {loading && (
                <Box sx={{ mt: 2, textAlign: 'center' }}>
                  <CloudUpload sx={{ fontSize: 48, color: 'primary.main', mb: 2, animation: 'pulse 2s infinite' }} />
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                    {uploadProgress !== null ? `Uploading image: ${uploadProgress}%` : 'Saving issue...'}
                  </Typography>
                  <Box sx={{ mt: 2, mb: 3 }}>
                    {uploadProgress !== null ? (
                      <LinearProgress 
                        variant="determinate" 
                        value={uploadProgress}
                        sx={{
                          height: 10,
                          borderRadius: 5,
                          backgroundColor: 'rgba(99, 102, 241, 0.1)',
                          '& .MuiLinearProgress-bar': {
                            background: 'linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%)',
                          },
                        }}
                      />
                    ) : (
                      <LinearProgress 
                        sx={{
                          height: 10,
                          borderRadius: 5,
                          backgroundColor: 'rgba(99, 102, 241, 0.1)',
                          '& .MuiLinearProgress-bar': {
                            background: 'linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%)',
                          },
                        }}
                      />
                    )}
                  </Box>
                  <Button
                    variant="outlined"
                    color="error"
                    size="medium"
                    onClick={cancelSubmission}
                    startIcon={<Cancel />}
                    sx={{
                      mt: 2,
                      borderRadius: 2,
                    }}
                  >
                    Cancel
                  </Button>
                </Box>
              )}
            </Paper>
          </Fade>
        )}

        <Fade in timeout={1000}>
          <Paper 
            sx={{ 
              p: 4,
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(20px)',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, flexGrow: 1 }}>
                Reported Issues
              </Typography>
            </Box>
            <IssueList />
          </Paper>
        </Fade>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          TransitionComponent={Grow}
        >
          <Alert 
            severity={snackbar.severity} 
            onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
            icon={snackbar.severity === 'success' ? <CheckCircle /> : undefined}
            sx={{
              borderRadius: 3,
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
            }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
}
// ...existing code...