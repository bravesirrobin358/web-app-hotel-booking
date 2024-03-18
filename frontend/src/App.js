import './App.css';
import React from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { Header } from './shared-components/Header';

function App() {
  return (
    <html>
      <main className="App">
      <Header/>
      </main>
      
      <Routes>
        {/* <Route path="/" element=/> */}
      </Routes>
    </html>
  );
}

export default App;