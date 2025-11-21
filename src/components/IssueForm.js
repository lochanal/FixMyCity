import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { 
  Box, TextField, Button, MenuItem, Typography, Fade, Avatar
} from '@mui/material';
import {
  ReportProblem, Image as ImageIcon, Send
} from '@mui/icons-material';

const categories = ['Pothole', 'Broken Light', 'Litter', 'Other'];

export default function IssueForm({ onSubmitCallback, submitting = false, onSubmitStart }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { category: '' }
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);     // Image preview

  const onSubmit = async (data) => {
    onSubmitStart?.();
    await onSubmitCallback({ ...data, image });
    reset({ category: '' });
    setImage(null);
    setPreview(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImage(file);

    if (file) {
      setPreview(URL.createObjectURL(file)); // Show preview
    }
  };

  return (
    <Fade in timeout={500}>
      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
          <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48 }}>
            <ReportProblem />
          </Avatar>
          <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary' }}>
            Report an Issue
          </Typography>
        </Box>

        <TextField
          label="Title"
          {...register('title', { required: 'Title is required' })}
          error={!!errors.title}
          helperText={errors.title?.message}
          fullWidth
          variant="outlined"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              '&:hover fieldset': {
                borderColor: 'primary.main',
              },
            },
          }}
        />

        <TextField
          label="Description"
          {...register('description', { required: 'Description is required' })}
          error={!!errors.description}
          helperText={errors.description?.message}
          multiline
          rows={4}
          fullWidth
          variant="outlined"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              '&:hover fieldset': {
                borderColor: 'primary.main',
              },
            },
          }}
        />

        <TextField
          label="Category"
          select
          {...register('category', { required: 'Category is required' })}
          error={!!errors.category}
          helperText={errors.category?.message}
          fullWidth
          variant="outlined"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
              '&:hover fieldset': {
                borderColor: 'primary.main',
              },
            },
          }}
        >
          <MenuItem value="" disabled>
            Select category
          </MenuItem>
          {categories.map((cat) => (
            <MenuItem key={cat} value={cat}>
              {cat}
            </MenuItem>
          ))}
        </TextField>

        {/* Upload button */}
        <Box>
          <Button 
            variant="outlined" 
            component="label" 
            startIcon={<ImageIcon />}
            sx={{
              borderRadius: 2,
              borderStyle: 'dashed',
              borderWidth: 2,
              py: 1.5,
              '&:hover': {
                borderStyle: 'solid',
                borderWidth: 2,
              },
            }}
          >
            {image ? 'Change Image' : 'Choose Image'}
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={handleImageChange}
            />
          </Button>
          {image && (
            <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
              {image.name}
            </Typography>
          )}
        </Box>

        {/* Image Preview */}
        {preview && (
          <Fade in timeout={300}>
            <Box
              sx={{
                position: 'relative',
                width: '100%',
                maxWidth: 400,
                borderRadius: 3,
                overflow: 'hidden',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
              }}
            >
              <img 
                src={preview} 
                alt="preview" 
                style={{
                  width: '100%',
                  height: 'auto',
                  display: 'block',
                }} 
              />
            </Box>
          </Fade>
        )}

        <Button 
          type="submit" 
          variant="contained" 
          disabled={submitting}
          size="large"
          endIcon={<Send />}
          sx={{
            mt: 2,
            py: 1.5,
            fontSize: '1rem',
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
            },
            '&:disabled': {
              background: 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
            },
          }}
        >
          {submitting ? 'Submitting...' : 'Submit Issue'}
        </Button>
      </Box>
    </Fade>
  );
}
