import './App.css';
import React, { useState } from 'react';
import axios from 'axios';
import { Link, Route, Routes } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';

import { Login } from './pages/Login';
import { Chambres } from './pages/Chambres';
import { Chambre } from './pages/Chambre';
import { Hotels } from './pages/Hotels';
import { Chaines } from './pages/Chaines';

function App({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userType, setUserType] = useState(null);
  const [userNas, setUserNas] = useState(null);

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

    } catch (error) {
      console.error(error.response.data.message);
    }
  }

  return (
    <main className="App">
      <AppBar position="sticky">
        <Toolbar className="header">
          <div className="header-logo-text">
            <Link to="/chambres" className="header-link">eHotels</Link>
          </div>
        </Toolbar>
      </AppBar>
      <div className="children-container">
        {children}
        {isLoggedIn ? (
          <Routes>
            <Route path="/chambres" element={<Chambres />} />
            <Route path="/hotels/:nomhotel/chambres/:numero" element={<Chambre />} />
            <Route path="/hotels" element={<Hotels />} />
            <Route path="/chaines" element={<Chaines />} />
          </Routes>
        ) : (
          <Login onLogin={handleLogin} />
        )}
      </div>
    </main>
  );
}

export default App;