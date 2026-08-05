import { useContext } from 'react';
import { AlertContext } from '../contexts/AlertContext';

export function useToast() {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useToast must be used within an AlertProvider');
  }
  return context;
}
