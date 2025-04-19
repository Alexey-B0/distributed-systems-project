import { SyntheticEvent, useState } from 'react';
import { TextField, Button, Typography, Link, Box } from '@mui/material';
import { useAuth } from '../hooks/useAuth';

const LoginForm = ({ onSwitchToSignUp }: { onSwitchToSignUp: () => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();

  const handleSubmit = (e: SyntheticEvent) => {
    e.preventDefault();
    login(username, password);
    console.log('Logging in with', { username });
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
      <Typography variant="h5" gutterBottom>
        Log In
      </Typography>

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
