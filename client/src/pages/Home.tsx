import { Grid } from '@mui/material';
import { Navbar } from '../components/Navbar';
import logo from '../assets/logo.png';

const Home = () => {
  return (
    <>
      <Navbar />
      <Grid container justifyContent="center" alignItems="center">
        <Grid justifyContent="center" alignContent="center" display="flex">
          <img src={logo} style={{ width: '50%', height: '50%' }} />
        </Grid>
      </Grid>
    </>
  );
};

export default Home;
