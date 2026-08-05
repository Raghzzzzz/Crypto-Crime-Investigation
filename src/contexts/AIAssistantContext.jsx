import React, { createContext, useState } from 'react';

export const AIAssistantContext = createContext();

export function AIAssistantProvider({ children }) {
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);

  const openAIAssistant = () => setIsAIAssistantOpen(true);
  const closeAIAssistant = () => setIsAIAssistantOpen(false);
  const toggleAIAssistant = () => setIsAIAssistantOpen(prev => !prev);

  return (
    <AIAssistantContext.Provider value={{ isAIAssistantOpen, openAIAssistant, closeAIAssistant, toggleAIAssistant }}>
      {children}
    </AIAssistantContext.Provider>
  );
}
