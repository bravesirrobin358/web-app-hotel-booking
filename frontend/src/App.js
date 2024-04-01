import './App.css';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

import { Login } from './pages/Login';
import { Chambres } from './pages/Chambres';
import { Chambre } from './pages/Chambre';
import { EmployeeCheckIn } from './pages/EmployeeCheckIn';
import { EmployeeManageClients } from './pages/EmployeeManageClients';
import { EmployeeManageEmployees } from './pages/EmployeeManageEmployees';
import { EmployeeManageHotels } from './pages/EmployeeManageHotels';
import { EmployeeManageRooms } from './pages/EmployeeManageRooms';
import { EmployeeManageChains } from  './pages/EmployeeManageChains';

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
      navigate('/employe/checkin');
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
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="header-logo-text" style={{ alignSelf: 'center' }}>
              eHotels
            </div>
            {isLoggedIn && userType === 'employee' && (
              <Breadcrumbs style={{ margin: '-0.5rem 0 1rem 0' }}>
                <Link to="/employe/checkin" className="breadcrumbs-link">Enregistrement</Link>
                <Link to="/employe/gerer-clients" className="breadcrumbs-link">Clients</Link>
                <Link to="/employe/gerer-employes" className="breadcrumbs-link">Employés</Link>
                <Link to="/employe/gerer-chambres" className="breadcrumbs-link">Chambres</Link>
                <Link to="/employe/gerer-hotels" className="breadcrumbs-link">Hôtels</Link>
                <Link to="/employe/gerer-chaines" className="breadcrumbs-link">Chaînes</Link>
              </Breadcrumbs>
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
            <Route path="/employe/checkin" element={<EmployeeCheckIn userNas={userNas} />} />
            <Route path="/employe/gerer-clients" element={<EmployeeManageClients userNas={userNas} />} />
            <Route path="/employe/gerer-employes" element={<EmployeeManageEmployees userNas={userNas} />} />
            <Route path="/employe/gerer-chambres" element={<EmployeeManageRooms userNas={userNas} />} />
            <Route path="/employe/gerer-hotels" element={<EmployeeManageHotels userNas={userNas} />} />
            <Route path="/employe/gerer-chaines" element={<EmployeeManageChains userNas={userNas} />} />
          </Routes>
        )}
        {!isLoggedIn && (
          <Routes>
            <Route path="/login" element={<Login onLogin={handleLogin} loginError={loginError} setLoginError={setLoginError} />} />
          </Routes>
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