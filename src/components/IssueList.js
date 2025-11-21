import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { 
  Card, CardContent, Typography, Box, Chip, Fade, Avatar
} from '@mui/material';
import {
  ReportProblem, AccessTime, CheckCircle, Pending
} from '@mui/icons-material';

const getStatusColor = (status) => {
  switch (status) {
    case 'resolved':
      return { color: 'success', icon: <CheckCircle /> };
    case 'pending':
      return { color: 'warning', icon: <Pending /> };
    default:
      return { color: 'default', icon: <ReportProblem /> };
  }
};

const getCategoryColor = (category) => {
  const colors = {
    'Pothole': 'error',
    'Broken Light': 'warning',
    'Litter': 'info',
    'Other': 'default',
  };
  return colors[category] || 'default';
};

export default function IssueList() {
  const [issues, setIssues] = useState([]);

  useEffect(() => {
    const q = query(collection(db, 'issues'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setIssues(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, []);

  if (issues.length === 0) {
    return (
      <Box
        sx={{
          textAlign: 'center',
          py: 8,
        }}
      >
        <Avatar
          sx={{
            width: 80,
            height: 80,
            mx: 'auto',
            mb: 2,
            bgcolor: 'rgba(99, 102, 241, 0.1)',
            color: 'primary.main',
          }}
        >
          <ReportProblem sx={{ fontSize: 40 }} />
        </Avatar>
        <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 500 }}>
          No reported issues yet.
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Be the first to report an issue in your city!
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {issues.map((issue, index) => {
        const statusInfo = getStatusColor(issue.status);
        const categoryColor = getCategoryColor(issue.category);
        
        return (
          <Fade in timeout={300 + index * 100} key={issue.id}>
            <Card 
              sx={{ 
                mb: 3,
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.7) 100%)',
                border: '1px solid rgba(99, 102, 241, 0.1)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 40px rgba(99, 102, 241, 0.2)',
                  borderColor: 'primary.main',
                },
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
                  <Avatar
                    sx={{
                      bgcolor: 'primary.main',
                      width: 48,
                      height: 48,
                    }}
                  >
                    <ReportProblem />
                  </Avatar>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        fontWeight: 700,
                        mb: 0.5,
                        color: 'text.primary',
                      }}
                    >
                      {issue.title}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                      <Chip
                        label={issue.category}
                        size="small"
                        color={categoryColor}
                        sx={{ fontWeight: 600 }}
                      />
                      <Chip
                        label={issue.status}
                        size="small"
                        color={statusInfo.color}
                        icon={statusInfo.icon}
                        sx={{ fontWeight: 600 }}
                      />
                    </Box>
                  </Box>
                </Box>

                <Typography 
                  variant="body1" 
                  sx={{ 
                    mb: 2,
                    color: 'text.secondary',
                    lineHeight: 1.7,
                  }}
                >
                  {issue.description}
                </Typography>

                {issue.imageUrl && (
                  <Box
                    sx={{
                      mt: 2,
                      borderRadius: 3,
                      overflow: 'hidden',
                      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
                    }}
                  >
                    <img 
                      src={issue.imageUrl} 
                      alt="Issue" 
                      style={{
                        width: '100%',
                        height: 'auto',
                        display: 'block',
                      }}
                    />
                  </Box>
                )}

                {issue.timestamp && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 2 }}>
                    <AccessTime sx={{ fontSize: 16, color: 'text.secondary' }} />
                    <Typography variant="caption" color="text.secondary">
                      {issue.timestamp?.toDate ? 
                        new Date(issue.timestamp.toDate()).toLocaleString() : 
                        'Recently reported'}
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Fade>
        );
      })}
    </Box>
  );
}