import React from 'react';
import { googleAuthUrl } from '../api/client.js';

const GoogleLoginButton = () => {
  return (
    <a href={googleAuthUrl}>
      <button type="button">Login with Google</button>
    </a>
  );
};

export default GoogleLoginButton;

