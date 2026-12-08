import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem('customer');
    return saved ? JSON.parse(saved) : null;
  });
  const [role, setRole] = useState(() => localStorage.getItem('role') || '');

  function login(customerData, jwtToken) {
    setCustomer(customerData);
    setToken(jwtToken);
    setRole(customerData.role);
    localStorage.setItem('token', jwtToken);
    localStorage.setItem('customer', JSON.stringify(customerData));
    localStorage.setItem('role', customerData.role);
  }

  function logout() {
    setCustomer(null);
    setToken('');
    setRole('');
    localStorage.removeItem('token');
    localStorage.removeItem('customer');
    localStorage.removeItem('role');
  }

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
