import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Box, TextField, Button, MenuItem, Typography } from '@mui/material';

const categories = ['Pothole', 'Broken Light', 'Litter', 'Other'];

export default function IssueForm({ onSubmitCallback }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const [image, setImage] = useState(null);
  const [uploading, setUploading] = useState(false);

  const onSubmit = async (data) => {
    setUploading(true);
    await onSubmitCallback({ ...data, image });
    reset();
    setImage(null);
    setUploading(false);
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(onSubmit)}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        maxWidth: 600,
        mb: 4,
        p: 2,
        border: '1px solid #ccc',
        borderRadius: 2,
      }}
    >
      <Typography variant="h6">Report an Issue</Typography>

      <TextField
        label="Title"
        {...register('title', { required: 'Title is required' })}
        error={!!errors.title}
        helperText={errors.title?.message}
        fullWidth
      />

      <TextField
        label="Description"
        {...register('description', { required: 'Description is required' })}
        error={!!errors.description}
        helperText={errors.description?.message}
        multiline
        rows={3}
        fullWidth
      />

      <TextField
        label="Category"
        select
        defaultValue=""
        {...register('category', { required: 'Category is required' })}
        error={!!errors.category}
        helperText={errors.category?.message}
        fullWidth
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

      <Button
        variant="contained"
        component="label"
        sx={{ alignSelf: 'flex-start' }}
      >
        Choose Image
        <input
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => setImage(e.target.files[0])}
        />
      </Button>
      {image && <Typography>{image.name}</Typography>}

      <Button type="submit" variant="contained" disabled={uploading}>
        {uploading ? 'Submitting...' : 'Submit Issue'}
      </Button>
    </Box>
  );
}