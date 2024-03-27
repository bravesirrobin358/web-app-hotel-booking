import './App.css';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

import { Login } from './pages/Login';
import { Chambres } from './pages/Chambres';
import { Chambre } from './pages/Chambre';
import { Hotels } from './pages/Hotels';
import { Chaines } from './pages/Chaines';

function App({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userType, setUserType] = useState(null);
  const [userNas, setUserNas] = useState(null);
  const [loginError, setLoginError] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (username, password) => {
    try {
      const response = await axios({
        method: 'post',
        url: '/login',
        data: {
          username: username,
          password: password
        }
      });

      console.log(response);

      setIsLoggedIn(true);
      setUserType(response.data.role);
      setUserNas(response.data.nas);
      setLoginError(null);

    } catch (error) {
      console.error(error.response.data.message);
      setLoginError(error.response.data.message);
    }
  }

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login');
    } else if (userType === 'client') {
      navigate('/chambres');
    } else if (userType === 'employee') {
      navigate('/hotels');
    }
  }, [isLoggedIn, userType]);

  const handleLogoutClick = () => {
    setIsLoggedIn(false);
    setUserType(null);
    setUserNas(null);
    setSnackbarOpen(true);
  };

  const handleCloseSnackbar = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }

    setSnackbarOpen(false);
  };

  return (
    <main className="App">
      <AppBar position="sticky">
        <Toolbar className="header" sx={{ display: 'flex', flexDirection: 'row' }}>
          {isLoggedIn ? (
            <Button variant="outlined" disabled sx={{ visibility: 'hidden', marginRight: 'auto' }}>Log Out</Button>
          ) : ('')}
          <div className="header-logo-text">
            {isLoggedIn && userType === 'client' && (
              <Link to="/chambres" className="header-link">eHotels</Link>
            )}
            {isLoggedIn && userType === 'employee' && (
              <span>eHotels</span>
            )}
            {!isLoggedIn && (
              <span>eHotels</span>
            )}
          </div>
          {isLoggedIn ? (
            <Button onClick={handleLogoutClick} variant="outlined" sx={{ marginLeft: 'auto' }}>Log Out</Button>
          ) : ('')}
        </Toolbar>
      </AppBar>
      <div className="children-container">
        {children}
        {isLoggedIn && userType === 'client' && (
          <Routes>
            <Route path="/chambres" element={<Chambres />} />
            <Route path="/hotels/:nomhotel/chambres/:numero" element={<Chambre userNas={userNas} />} />
          </Routes>
        )}
        {isLoggedIn && userType === 'employee' && (
          <Routes>
            <Route path="/hotels" element={<Hotels />} />
            <Route path="/chaines" element={<Chaines />} />
          </Routes>
        )}
        {!isLoggedIn && (
          <Login onLogin={handleLogin} loginError={loginError} setLoginError={setLoginError} />
        )}
      </div>
      <Snackbar anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} open={snackbarOpen} autoHideDuration={5000} onClose={handleCloseSnackbar}>
        <Alert
          onClose={handleCloseSnackbar}
          severity='info'
          sx={{ width: '100%' }}
        >
          Vous êtes déconnecté.
        </Alert>
      </Snackbar>
    </main>
  );
}

export default App;