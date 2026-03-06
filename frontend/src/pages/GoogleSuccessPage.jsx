import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const GoogleSuccessPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (token) {
      window.localStorage.setItem('userToken', token);
    }
    navigate('/user', { replace: true });
  }, [navigate]);

  return (
    <div className="section">
      <div className="card">
        <h2>Completing Google login...</h2>
        <p className="muted">You will be redirected shortly.</p>
      </div>
    </div>
  );
};

export default GoogleSuccessPage;

