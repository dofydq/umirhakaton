'use client';

import { useState } from 'react';
import Login from '@/components/auth/Login';
import Register from '@/components/auth/Register';

export default function AuthTerminal() {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  return authMode === 'login'
    ? <Login onSwitch={() => setAuthMode('register')} />
    : <Register onSwitch={() => setAuthMode('login')} />;
}

