import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { PharmacyProvider } from './context/PharmacyContext';
import { ToastProvider } from './context/ToastContext';
import { AppRoutes } from './routes/AppRoutes';

export default function App() {
  return (
    <ToastProvider>
      <PharmacyProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </PharmacyProvider>
    </ToastProvider>
  );
}
