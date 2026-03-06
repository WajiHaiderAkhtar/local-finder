import React, { useEffect, useState, useRef } from 'react';
import LoginForm from '../components/LoginForm.jsx';
import GoogleLoginButton from '../components/GoogleLoginButton.jsx';
import ShopResultList from '../components/ShopResultList.jsx';
import { authApi, searchApi } from '../api/client.js';
import { loginSchema, userRegisterSchema, getFirstError } from '../validation/auth.js';
import { createUserOrderSocket } from '../socket.js';

const UserSearchPage = () => {
  const [token, setToken] = useState(null);
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerNumber, setRegisterNumber] = useState('');
  const [productCategory, setProductCategory] = useState('');
  const [coords, setCoords] = useState({ latitude: null, longitude: null });
  const [orderId, setOrderId] = useState(null);
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const orderSocketRef = useRef(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginSuccess, setLoginSuccess] = useState('');
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState('');

  useEffect(() => {
    const stored = window.localStorage.getItem('userToken');
    if (stored) {
      setToken(stored);
    }
  }, []);

  useEffect(() => {
    if (!orderId || !token) return;
    const fetchResults = async () => {
      const data = await searchApi.getResults(token, orderId);
      if (data && Array.isArray(data.retailers)) {
        setResults(data.retailers);
      }
    };
    const socket = createUserOrderSocket(orderId, fetchResults);
    fetchResults();
    orderSocketRef.current = socket;
    return () => {
      socket.close();
      orderSocketRef.current = null;
    };
  }, [orderId, token]);

  const handleUserLogin = async ({ email, password }) => {
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setLoginError(getFirstError(parsed));
      return;
    }
    setLoginLoading(true);
    setLoginError('');
    setLoginSuccess('');
    const data = await authApi.userLogin(parsed.data);
    setLoginLoading(false);
    if (data && data.token) {
      setToken(data.token);
      window.localStorage.setItem('userToken', data.token);
      setLoginSuccess('Logged in successfully.');
    } else {
      setLoginError(data?.message || 'Login failed.');
    }
  };

  const handleUserRegister = async (e) => {
    e.preventDefault();
    const parsed = userRegisterSchema.safeParse({
      name: registerName,
      email: registerEmail,
      password: registerPassword,
      number: registerNumber || undefined,
    });
    if (!parsed.success) {
      setRegisterError(getFirstError(parsed));
      return;
    }
    setRegisterLoading(true);
    setRegisterError('');
    setRegisterSuccess('');
    const data = await authApi.userRegister(parsed.data);
    setRegisterLoading(false);
    if (data && data.token) {
      setToken(data.token);
      window.localStorage.setItem('userToken', data.token);
      setRegisterPassword('');
      setRegisterSuccess('Registered and logged in.');
    } else {
      setRegisterError(data?.message || 'Registration failed.');
    }
  };

  const handleLogout = () => {
    setToken(null);
    window.localStorage.removeItem('userToken');
    setLoginError('');
    setLoginSuccess('');
    setRegisterError('');
    setRegisterSuccess('');
    setOrderId(null);
    setResults([]);
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      () => {
        // ignore errors for this prototype
      }
    );
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!token || !productCategory || coords.latitude == null || coords.longitude == null) {
      return;
    }
    setSearching(true);
    setResults([]);
    try {
      const data = await searchApi.startSearch(token, {
        productCategory,
        latitude: coords.latitude,
        longitude: coords.longitude,
      });
      if (data && data.orderId) {
        setOrderId(data.orderId);
      }
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="section">
      {token && (
        <div className="card" style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}

      <div className="row">
        <LoginForm
          onSubmit={handleUserLogin}
          submitLabel="User login"
          loading={loginLoading}
          error={loginError}
          success={loginSuccess}
        />
        <div className="card">
          <h2>User register</h2>
          <form onSubmit={handleUserRegister}>
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                value={registerName}
                onChange={(e) => setRegisterName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={registerEmail}
                onChange={(e) => setRegisterEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Number (optional)</label>
              <input
                type="text"
                value={registerNumber}
                onChange={(e) => setRegisterNumber(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={registerPassword}
                onChange={(e) => setRegisterPassword(e.target.value)}
              />
            </div>
            <button type="submit" disabled={registerLoading}>
              {registerLoading ? 'Registering...' : 'Register & login'}
            </button>
            {registerError && <p className="message message-error">{registerError}</p>}
            {registerSuccess && <p className="message message-success">{registerSuccess}</p>}
          </form>
        </div>
      </div>

      <div className="card">
        <h2>Or login with Google</h2>
        <GoogleLoginButton />
      </div>

      <div className="card">
        <h2>User search</h2>
        <p className="muted">
          Logged in: {token ? 'Yes' : 'No'} • Location:{' '}
          {coords.latitude && coords.longitude
            ? `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`
            : 'Not set'}
        </p>
        <div style={{ marginBottom: '0.75rem' }}>
          <button type="button" onClick={handleUseLocation}>
            Use my current location
          </button>
        </div>

        <form onSubmit={handleSearch}>
          <div className="form-group">
            <label>Product category</label>
            <input
              type="text"
              value={productCategory}
              onChange={(e) => setProductCategory(e.target.value)}
              placeholder="e.g. groceries, medicines"
            />
          </div>
          <button type="submit" disabled={searching}>
            {searching ? 'Sending request...' : 'Search nearby shops'}
          </button>
        </form>

        {orderId && (
          <p className="muted" style={{ marginTop: '0.75rem' }}>
            Waiting for nearby shops to respond. Yes shops will appear below automatically.
          </p>
        )}
      </div>

      <div className="card">
        <h2>Yes shops</h2>
        <ShopResultList results={results} />
      </div>
    </div>
  );
};

export default UserSearchPage;

