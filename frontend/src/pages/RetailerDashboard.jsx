import React, { useEffect, useState } from 'react';
import LoginForm from '../components/LoginForm.jsx';
import NotificationModal from '../components/NotificationModal.jsx';
import { authApi } from '../api/client.js';
import { createRetailerSocket } from '../socket.js';
import { loginSchema, retailerRegisterSchema, getFirstError } from '../validation/auth.js';

const RetailerDashboard = () => {
  const [token, setToken] = useState(null);
  const [retailer, setRetailer] = useState(null);
  const [socket, setSocket] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentOrderId, setCurrentOrderId] = useState(null);
  const [currentCategory, setCurrentCategory] = useState('');
  const [lastResponse, setLastResponse] = useState(null);
  const [regOwnerName, setRegOwnerName] = useState('');
  const [regShopName, setRegShopName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regOwnerNumber, setRegOwnerNumber] = useState('');
  const [regCategory, setRegCategory] = useState('');
  const [regLongitude, setRegLongitude] = useState('');
  const [regLatitude, setRegLatitude] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginSuccess, setLoginSuccess] = useState('');
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState('');

  useEffect(() => {
    const storedToken = window.localStorage.getItem('retailerToken');
    const storedRetailer = window.localStorage.getItem('retailerData');
    if (storedToken && storedRetailer) {
      const parsed = JSON.parse(storedRetailer);
      setToken(storedToken);
      setRetailer(parsed);
      const s = createRetailerSocket(parsed.id, handleSearchRequest);
      setSocket(s);
      return () => {
        s.close();
      };
    }
  }, []);

  const handleSearchRequest = (data, s) => {
    setCurrentOrderId(data.orderId);
    setCurrentCategory(data.productCategory);
    setModalVisible(true);
    setLastResponse(null);
    if (s) {
      setSocket(s);
    }
  };

  const handleRetailerLogin = async ({ email, password }) => {
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setLoginError(getFirstError(parsed));
      return;
    }
    setLoginLoading(true);
    setLoginError('');
    setLoginSuccess('');
    const data = await authApi.retailerLogin(parsed.data);
    setLoginLoading(false);
    if (data && data.token && data.retailer) {
      setToken(data.token);
      setRetailer(data.retailer);
      window.localStorage.setItem('retailerToken', data.token);
      window.localStorage.setItem('retailerData', JSON.stringify(data.retailer));
      const s = createRetailerSocket(data.retailer.id, handleSearchRequest);
      setSocket(s);
      setLoginSuccess('Logged in successfully.');
    } else {
      setLoginError(data?.message || 'Login failed.');
    }
  };

  const handleUseLocationForRegister = () => {
    if (!navigator.geolocation) {
      setRegisterError('Geolocation is not supported by your browser.');
      return;
    }
    setRegisterError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setRegLatitude(String(pos.coords.latitude));
        setRegLongitude(String(pos.coords.longitude));
      },
      () => setRegisterError('Could not get your location.')
    );
  };

  const handleRetailerRegister = async (e) => {
    e.preventDefault();
    if (!regOwnerName || !regShopName || !regEmail || !regPassword) {
      setRegisterError('Owner name, shop name, email and password are required.');
      return;
    }
    setRegisterLoading(true);
    setRegisterError('');
    setRegisterSuccess('');
    const payload = {
      ownerName: regOwnerName,
      shopName: regShopName,
      ownerNumber: regOwnerNumber,
      shopCategory: regCategory,
      email: regEmail,
      password: regPassword,
    };
    if (regLongitude && regLatitude) {
      payload.longitude = Number(regLongitude);
      payload.latitude = Number(regLatitude);
    }
    const data = await authApi.retailerRegister(payload);
    setRegisterLoading(false);
    if (data && data.token && data.retailer) {
      setToken(data.token);
      setRetailer(data.retailer);
      window.localStorage.setItem('retailerToken', data.token);
      window.localStorage.setItem('retailerData', JSON.stringify(data.retailer));
      const s = createRetailerSocket(data.retailer.id, handleSearchRequest);
      setSocket(s);
      setRegPassword('');
      setRegisterSuccess('Registered and logged in.');
    } else {
      setRegisterError(data?.message || 'Registration failed.');
    }
  };

  const handleLogout = () => {
    if (socket) socket.close();
    setSocket(null);
    setToken(null);
    setRetailer(null);
    window.localStorage.removeItem('retailerToken');
    window.localStorage.removeItem('retailerData');
    setLoginError('');
    setLoginSuccess('');
    setRegisterError('');
    setRegisterSuccess('');
  };

  const handleRespond = (response) => {
    if (!socket || !currentOrderId || !retailer) {
      setModalVisible(false);
      return;
    }
    socket.emit('retailerResponse', {
      orderId: currentOrderId,
      retailerId: retailer.id,
      response,
    });
    setLastResponse(response);
    setModalVisible(false);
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

      <div className="card">
        <h2>Retailer login</h2>
        <p className="muted">
          Logged in as: {retailer ? retailer.shopName : 'Not logged in'}
        </p>
        <LoginForm
          onSubmit={handleRetailerLogin}
          submitLabel="Retailer login"
          loading={loginLoading}
          error={loginError}
          success={loginSuccess}
        />
      </div>

      <div className="card">
        <h2>Retailer register</h2>
        <form onSubmit={handleRetailerRegister}>
          <div className="form-group">
            <label>Owner name</label>
            <input
              type="text"
              value={regOwnerName}
              onChange={(e) => setRegOwnerName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Shop name</label>
            <input
              type="text"
              value={regShopName}
              onChange={(e) => setRegShopName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={regPassword}
              onChange={(e) => setRegPassword(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Owner number (optional)</label>
            <input
              type="text"
              value={regOwnerNumber}
              onChange={(e) => setRegOwnerNumber(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Shop category (optional)</label>
            <input
              type="text"
              value={regCategory}
              onChange={(e) => setRegCategory(e.target.value)}
            />
          </div>
          <div className="form-group">
            <button type="button" onClick={handleUseLocationForRegister}>
              Use my location
            </button>
            <p className="muted" style={{ marginTop: '0.35rem' }}>
              Fills latitude/longitude below for nearby search.
            </p>
          </div>
          <div className="row">
            <div className="form-group">
              <label>Longitude (optional)</label>
              <input
                type="number"
                step="0.000001"
                value={regLongitude}
                onChange={(e) => setRegLongitude(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Latitude (optional)</label>
              <input
                type="number"
                step="0.000001"
                value={regLatitude}
                onChange={(e) => setRegLatitude(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" disabled={registerLoading}>
            {registerLoading ? 'Registering...' : 'Register & login'}
          </button>
          {registerError && <p className="message message-error">{registerError}</p>}
          {registerSuccess && <p className="message message-success">{registerSuccess}</p>}
        </form>
      </div>

      <div className="card">
        <h2>Notification status</h2>
        <p className="muted">
          Socket connected: {socket && socket.connected ? 'Yes' : 'No'}
        </p>
        {lastResponse && (
          <p className="muted">
            Last response: <strong>{lastResponse.toUpperCase()}</strong> for{' '}
            <strong>{currentCategory}</strong>
          </p>
        )}
      </div>

      <NotificationModal
        visible={modalVisible}
        productCategory={currentCategory}
        onRespond={handleRespond}
      />
    </div>
  );
};

export default RetailerDashboard;

