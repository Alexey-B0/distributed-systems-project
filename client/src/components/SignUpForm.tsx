import { SyntheticEvent, useState } from 'react';
import { TextField, Button, Typography, Link, Box } from '@mui/material';
import { useAuth } from '../hooks/useAuth';
import { BrokerError } from '../errors/BrokerError';

const SignupForm = ({ onSwitchToLogin }: { onSwitchToLogin: () => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string>('');
  const { createUser } = useAuth();

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      const response = await createUser(username, password);
      alert(response?.data?.message ?? 'User created successfully!');
      setUsername('');
      setPassword('');
      setConfirmPassword('');
    } catch (error) {
      if (error instanceof BrokerError) {
        if (error.statusCode === 409) {
          setError('User already exists');
        } else {
          alert(error.message);
        }
      }
    }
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
        data-testid="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        fullWidth
        margin="normal"
        required
      />

      <TextField
        label="Confirm Password"
        type="password"
        data-testid="confirm_password"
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
