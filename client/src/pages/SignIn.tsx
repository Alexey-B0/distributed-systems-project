import { Grid, Paper } from '@mui/material';

import { useState } from 'react';
import LogInForm from '../components/LogInForm';
import SignUpForm from '../components/SignUpForm';
import { Navbar } from '../components/Navbar';

const SignIn = () => {
  const [logIn, setLogin] = useState<boolean>(true);

  return (
    <>
      <Navbar />
      <Grid
        container
        justifyContent="center"
        alignItems="center"
        sx={{ minHeight: '100vh', bgcolor: 'background.default', p: 2 }}
      >
        <Grid size={{ xs: 12, sm: 8, md: 4 }}>
          <Paper elevation={3} sx={{ p: 4 }}>
            {logIn ? (
              <LogInForm onSwitchToSignUp={() => setLogin(false)} />
            ) : (
              <SignUpForm onSwitchToLogin={() => setLogin(true)} />
            )}
          </Paper>
        </Grid>
      </Grid>
    </>
  );
};

export default SignIn;
