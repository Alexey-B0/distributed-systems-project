import { SyntheticEvent, useState } from 'react';
import { TextField, Button, Typography, Link, Box } from '@mui/material';
import { useAuth } from '../hooks/useAuth';
import { BrokerError } from '../errors/BrokerError';

const LoginForm = ({ onSwitchToSignUp }: { onSwitchToSignUp: () => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>('');
  const { login } = useAuth();

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    setError('');

    try {
      const response = await login(username, password);
      alert(response?.data?.message ?? 'Sign in successful!');
      setUsername('');
      setPassword('');
    } catch (error) {
      if (error instanceof BrokerError) {
        if (error.statusCode === 404) {
          setError('User not found, please enter the data again');
        } else {
          alert(error.message);
        }
      }
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
      <Typography variant="h5" gutterBottom>
        Log In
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

      <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>
        Log In
      </Button>

      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mt={2}
      >
        <Link href="#" underline="hover" onClick={(e) => e.preventDefault()}>
          Forgot password?
        </Link>
        <Typography variant="body2">
          Don't have an account?{' '}
          <Link component="button" underline="hover" onClick={onSwitchToSignUp}>
            Sign Up
          </Link>
        </Typography>
      </Box>
    </Box>
  );
};

export default LoginForm;
