import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import UserSearchPage from './pages/UserSearchPage.jsx';
import RetailerDashboard from './pages/RetailerDashboard.jsx';
import GoogleSuccessPage from './pages/GoogleSuccessPage.jsx';

const App = () => {
  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Nearby Shop Prototype</h1>
        <nav>
          <Link to="/user">User</Link>
          <Link to="/retailer">Retailer</Link>
        </nav>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<UserSearchPage />} />
          <Route path="/user" element={<UserSearchPage />} />
          <Route path="/retailer" element={<RetailerDashboard />} />
          <Route path="/google-success" element={<GoogleSuccessPage />} />
        </Routes>
      </main>
    </div>
  );
};

export default App;

