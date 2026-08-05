import React, { createContext, useState } from 'react';

export const AlertContext = createContext();

export function AlertProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const triggerToast = (toastObj) => {
    setToasts(prev => [toastObj, ...prev]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== toastObj.id));
    }, 5000);
  };

  const handleDismissToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <AlertContext.Provider value={{ toasts, triggerToast, handleDismissToast }}>
      {children}
    </AlertContext.Provider>
  );
}
