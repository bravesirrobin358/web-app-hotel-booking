import './App.css';
import React from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';

import { Chambres } from './pages/Chambres';
import { Hotels } from './pages/Hotels';
import { Chaines } from './pages/Chaines';

function App({ children }) {
  return (
      <main className="App">
        <AppBar position="sticky">
          <Toolbar className="header">
            <div className="header-logo-text">
              eHotels
            </div>
            <Breadcrumbs style={{ margin: '0rem 1rem 1rem 0.5rem' }}>
              <Link to="/chambres" className="breadcrumbs-link">Chambres</Link>
              <Link to="/hotels" className="breadcrumbs-link">Hotels</Link>
              <Link to="/chaines" className="breadcrumbs-link">Chaines</Link>
            </Breadcrumbs>
          </Toolbar>
        </AppBar>
        <div className="children-container">
          {children}
          <Routes>
          <Route path="/chambres" element={<Chambres />} />
          <Route path="/hotels" element={<Hotels />} />
          <Route path="/chaines" element={<Chaines />} />
        </Routes>
        </div>
      </main>
  );
}

export default App;