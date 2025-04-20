import { SyntheticEvent, useState } from 'react';
import { TextField, Button, Typography, Link, Box } from '@mui/material';
import { useAuth } from '../hooks/useAuth';

const SignupForm = ({ onSwitchToLogin }: { onSwitchToLogin: () => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string>('');
  const { createUser } = useAuth();

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    const response = await createUser(username, password);

    if (!response) {
      alert('A network error has occured, please check your connection');
      return;
    }

    if (response?.status === 200) {
      alert('User created successfully!');
    } else if (response.status === 404) {
      setError('Username already exists, please make another one');
    } else
      alert(
        'We are experiencing some difficluties on our end. Please try again later'
      );

    setError('');
    setUsername('');
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
      <Typography variant="h5" gutterBottom>
        Sign Up
      </Typography>

      {error && (
        <Typography color="error" variant="body2">
          {error}
        </Typography>
      )}

      <TextField
        label="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        fullWidth
        margin="normal"
        required
      />

      <TextField
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        fullWidth
        margin="normal"
        required
      />

      <TextField
        label="Confirm Password"
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        fullWidth
        margin="normal"
        required
      />

      <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>
        Sign Up
      </Button>

      <Box display="flex" justifyContent="flex-end" mt={2}>
        <Typography variant="body2">
          Already have an account?{' '}
          <Link component="button" underline="hover" onClick={onSwitchToLogin}>
            Log In
          </Link>
        </Typography>
      </Box>
    </Box>
  );
};

export default SignupForm;
