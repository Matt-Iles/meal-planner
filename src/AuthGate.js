import React, { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';

import { auth } from './firebase';
import App from './App';
import Login from './components/js/Login';

const AuthGate = () => {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setCheckingAuth(false);
    });

    return unsubscribe;
  }, []);

  if (checkingAuth) {
    return <div style={{ padding: 30 }}>Loading...</div>;
  }

  if (!user) {
    return <Login />;
  }

  return <App />;
};

export default AuthGate;
