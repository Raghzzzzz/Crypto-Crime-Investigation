import React, { createContext, useState, useContext, useEffect } from 'react';

export const translations = {
  en: {
    // Navigation & Sidebar
    dashboard: 'Dashboard',
    explorer: 'Blockchain Explorer',
    wallet: 'Wallet Investigation',
    transaction: 'Transaction Explorer',
    graph: 'Graph Analysis',
    risk: 'Risk Scoring',
    ai: 'AI Detection & XAI',
    monitor: 'Multi-Chain Monitor',
    timeline: 'Investigation Timeline',
    cases: 'Cases',
    evidence: 'Evidence Vault',
    audit: 'Audit Logs',
    management: 'User Management',
    profile: 'Investigator Profile',
    analytics: 'Investigator Analytics',
    reports: 'Reports & Export',
    settings: 'Settings',
    feedback: 'Feedback',
    liveEngineActive: 'Live AI Engine Active',
    cryptoCrimeAI: 'Crypto Crime AI',

    // Header & Actions
    universalSearch: 'Universal Search: Wallet, TX Hash, Case ID...',
    aiAssistant: 'AI Assistant',
    myProfile: 'My Profile',
    accountSettings: 'Account Settings',
    changePassword: 'Change Password',
    terminateSession: 'Terminate Session (Logout)',
    alertCenter: 'Real-Time Alert Center',
    markAllRead: 'Mark All Read',

    // Settings
    settingsTitle: 'Investigator Profile, Security & API Settings',
    settingsSub: 'Manage investigator credentials, node connections, indexer API keys, Role-Based Access Control (RBAC), and 2FA.',
    saveChanges: 'Save Changes',
    settingsSaved: 'Settings Saved',
    platformPreferences: 'Platform & Localization Preferences',
    colorThemeSelector: 'Interface Color Theme Selector',
    systemLanguage: 'System Language',
    investigationTimezone: 'Investigation Timezone',
    hardware2fa: 'Hardware 2FA / YubiKey Authentication',
    apiConnectionKeys: 'Blockchain API Connection Keys',
    activeSessions: 'Active Investigator Sessions',
    activeStatus: 'ACTIVE',

    // Common
    search: 'Search',
    cancel: 'Cancel',
    create: 'Create',
    clearanceStandard: 'Clearance Standard',
    activeUsers: 'Active Users',
  },
  ta: {
    // Navigation & Sidebar (Tamil)
    dashboard: 'முகப்புப்பலகை (Dashboard)',
    explorer: 'பிளாக்செயின் உலாவி (Blockchain Explorer)',
    wallet: 'வாலட் விசாரணை (Wallet Investigation)',
    transaction: 'பரிவர்த்தனை உலாவி (Transaction Explorer)',
    graph: 'வரைபட பகுப்பாய்வு (Graph Analysis)',
    risk: 'அபாய மதிப்பீடு (Risk Scoring)',
    ai: 'செயற்கை நுண்ணறிவு கண்டறிதல் (AI Detection)',
    monitor: 'பல சங்கிலி கண்காணிப்பு (Multi-Chain Monitor)',
    timeline: 'விசாரணை காலக்கோடு (Timeline)',
    cases: 'வழக்குகள் (Cases)',
    evidence: 'சான்றுகள் பெட்டகம் (Evidence Vault)',
    audit: 'தணிக்கை பதிவுகள் (Audit Logs)',
    management: 'பயனாளர்கள் நிர்வாகம் (User Management)',
    profile: 'விசாரணையாளர் சுயவிவரம் (Profile)',
    analytics: 'விசாரணை பகுப்பாய்வு (Analytics)',
    reports: 'அறிக்கைகள் மற்றும் ஏற்றுமதி (Reports)',
    settings: 'அமைப்புகள் (Settings)',
    feedback: 'கருத்துகள் (Feedback)',
    liveEngineActive: 'AI எஞ்சின் இயங்குகிறது',
    cryptoCrimeAI: 'கிரிப்டோ குற்றப் பிரிவு AI',

    // Header & Actions
    universalSearch: 'தேடுதல்: வாலட், பரிவர்த்தனை, வழக்கு...',
    aiAssistant: 'AI உதவியாளர்',
    myProfile: 'என் சுயவிவரம்',
    accountSettings: 'கணக்கு அமைப்புகள்',
    changePassword: 'கடவுச்சொல்லை மாற்று',
    terminateSession: 'அமர்வை முடி (வெளியேறு)',
    alertCenter: 'நேரலை எச்சரிக்கை மையம்',
    markAllRead: 'அனைத்தையும் படித்ததாகக் குறி',

    // Settings
    settingsTitle: 'விசாரணையாளர் சுயவிவரம், பாதுகாப்பு மற்றும் API அமைப்புகள்',
    settingsSub: 'சான்றுகள், கணு இணைப்புகள், API சாவிகள் மற்றும் 2FA பாதுகாப்பை நிர்வகிக்கவும்.',
    saveChanges: 'மாற்றங்களைச் சேமி',
    settingsSaved: 'அமைப்புகள் சேமிக்கப்பட்டன',
    platformPreferences: 'தளம் மற்றும் மொழி விருப்பத்தேர்வுகள்',
    colorThemeSelector: 'வண்ணக் கருப்பொருள் தேர்வு',
    systemLanguage: 'அமைப்பின் மொழி',
    investigationTimezone: 'விசாரணை நேர மண்டலம்',
    hardware2fa: 'வன்பொருள் 2FA பாதுகாப்பு',
    apiConnectionKeys: 'பிளாக்செயின் API இணைப்புகள்',
    activeSessions: 'செயலில் உள்ள அமர்வுகள்',
    activeStatus: 'செயலில் உள்ளது',

    // Common
    search: 'தேடு',
    cancel: 'ரத்து செய்',
    create: 'உருவாக்கு',
    clearanceStandard: 'அனுமதித் தரம்',
    activeUsers: 'செயலில் உள்ள பயனர்கள்',
  },
  fr: {
    // Navigation & Sidebar (French)
    dashboard: 'Tableau de bord',
    explorer: 'Explorateur Blockchain',
    wallet: 'Enquête de Portefeuille',
    transaction: 'Explorateur de Transactions',
    graph: 'Analyse Graphique',
    risk: 'Évaluation des Risques',
    ai: 'Détection IA & XAI',
    monitor: 'Moniteur Multi-Chaînes',
    timeline: 'Chronologie des Enquêtes',
    cases: 'Dossiers & Affaires',
    evidence: 'Coffre-fort de Preuves',
    audit: 'Journaux d\'Audit',
    management: 'Gestion des Utilisateurs',
    profile: 'Profil de l\'Enquêteur',
    analytics: 'Analytique Enquêteur',
    reports: 'Rapports & Exportation',
    settings: 'Paramètres',
    feedback: 'Commentaires',
    liveEngineActive: 'Moteur IA Actif',
    cryptoCrimeAI: 'Crypto Crime IA',

    // Header & Actions
    universalSearch: 'Recherche Universelle: Portefeuille, TX, Affaire...',
    aiAssistant: 'Assistant IA',
    myProfile: 'Mon Profil',
    accountSettings: 'Paramètres du Compte',
    changePassword: 'Changer le Mot de Passe',
    terminateSession: 'Fermer la Session (Déconnexion)',
    alertCenter: 'Centre d\'Alertes en Temps Réel',
    markAllRead: 'Tout Marquer Comme Lu',

    // Settings
    settingsTitle: 'Profil Enquêteur, Sécurité & Paramètres API',
    settingsSub: 'Gérer les identifiants d\'enquêteur, les clés API et le contrôle d\'accès basé sur les rôles.',
    saveChanges: 'Enregistrer les Modifications',
    settingsSaved: 'Paramètres Enregistrés',
    platformPreferences: 'Préférences de Plateforme & Localisation',
    colorThemeSelector: 'Sélecteur de Thème Couleur',
    systemLanguage: 'Langue du Système',
    investigationTimezone: 'Fuseau Horaire d\'Enquête',
    hardware2fa: 'Authentification Matérielle 2FA',
    apiConnectionKeys: 'Clés de Connexion API Blockchain',
    activeSessions: 'Sessions d\'Enquêteurs Actives',
    activeStatus: 'ACTIF',

    // Common
    search: 'Rechercher',
    cancel: 'Annuler',
    create: 'Créer',
    clearanceStandard: 'Norme d\'Accréditation',
    activeUsers: 'Utilisateurs Actifs',
  },
  de: {
    // Navigation & Sidebar (German)
    dashboard: 'Dashboard',
    explorer: 'Blockchain Explorer',
    wallet: 'Wallet-Ermittlung',
    transaction: 'Transaktions-Explorer',
    graph: 'Graphenanalyse',
    risk: 'Risikobewertung',
    ai: 'KI-Erkennung & XAI',
    monitor: 'Multi-Chain-Überwachung',
    timeline: 'Ermittlungszeitleiste',
    cases: 'Fälle & Ermittlungen',
    evidence: 'Asservatenkammer',
    audit: 'Audit-Protokolle',
    management: 'Benutzerverwaltung',
    profile: 'Ermittlerprofil',
    analytics: 'Ermittler-Analytik',
    reports: 'Berichte & Export',
    settings: 'Einstellungen',
    feedback: 'Feedback',
    liveEngineActive: 'Live-KI-Engine Aktiv',
    cryptoCrimeAI: 'Krypto-Kriminalitäts-KI',

    // Header & Actions
    universalSearch: 'Universelle Suche: Wallet, TX-Hash, Fall-ID...',
    aiAssistant: 'KI-Assistent',
    myProfile: 'Mein Profil',
    accountSettings: 'Konto-Einstellungen',
    changePassword: 'Passwort Ändern',
    terminateSession: 'Sitzung Beenden (Abmelden)',
    alertCenter: 'Echtzeit-Warnzentrale',
    markAllRead: 'Alle als Gelesen Markieren',

    // Settings
    settingsTitle: 'Ermittlerprofil, Sicherheit & API-Einstellungen',
    settingsSub: 'Verwalten Sie Anmeldeinformationen, Node-Verbindungen, API-Schlüssel und 2FA.',
    saveChanges: 'Änderungen Speichern',
    settingsSaved: 'Einstellungen Gespeichert',
    platformPreferences: 'Plattform- & Lokalisierungseinstellungen',
    colorThemeSelector: 'Farbschema-Auswahl',
    systemLanguage: 'System-Sprache',
    investigationTimezone: 'Ermittlungs-Zeitzone',
    hardware2fa: 'Hardware-2FA / YubiKey-Authentifizierung',
    apiConnectionKeys: 'Blockchain-API-Schlüssel',
    activeSessions: 'Aktive Ermittler-Sitzungen',
    activeStatus: 'AKTIV',

    // Common
    search: 'Suchen',
    cancel: 'Abbrechen',
    create: 'Erstellen',
    clearanceStandard: 'Sicherheitsstufe',
    activeUsers: 'Aktive Benutzer',
  },
  es: {
    // Navigation & Sidebar (Spanish)
    dashboard: 'Panel de Control',
    explorer: 'Explorador Blockchain',
    wallet: 'Investigación de Billetera',
    transaction: 'Explorador de Transacciones',
    graph: 'Análisis de Grafos',
    risk: 'Puntuación de Riesgo',
    ai: 'Detección IA & XAI',
    monitor: 'Monitor Multicadena',
    timeline: 'Línea de Tiempo de Investigación',
    cases: 'Casos y Expedientes',
    evidence: 'Bóveda de Evidencias',
    audit: 'Registros de Auditoría',
    management: 'Gestión de Usuarios',
    profile: 'Perfil del Investigador',
    analytics: 'Analítica de Investigación',
    reports: 'Informes y Exportación',
    settings: 'Configuración',
    feedback: 'Comentarios',
    liveEngineActive: 'Motor IA Activo',
    cryptoCrimeAI: 'Criptocrimen IA',

    // Header & Actions
    universalSearch: 'Búsqueda Universal: Billetera, Hash, Caso...',
    aiAssistant: 'Asistente IA',
    myProfile: 'Mi Perfil',
    accountSettings: 'Configuración de Cuenta',
    changePassword: 'Cambiar Contraseña',
    terminateSession: 'Cerrar Sesión',
    alertCenter: 'Centro de Alertas en Tiempo Real',
    markAllRead: 'Marcar Todo Como Leído',

    // Settings
    settingsTitle: 'Perfil de Investigador, Seguridad y API',
    settingsSub: 'Gestione credenciales, conexiones de nodos, claves API y autenticación 2FA.',
    saveChanges: 'Guardar Cambios',
    settingsSaved: 'Configuración Guardada',
    platformPreferences: 'Preferencias de Plataforma y Localización',
    colorThemeSelector: 'Selector de Tema de Color',
    systemLanguage: 'Idioma del Sistema',
    investigationTimezone: 'Zona Horaria de Investigación',
    hardware2fa: 'Autenticación 2FA por Hardware',
    apiConnectionKeys: 'Claves de Conexión API Blockchain',
    activeSessions: 'Sesiones Activas de Investigadores',
    activeStatus: 'ACTIVO',

    // Common
    search: 'Buscar',
    cancel: 'Cancelar',
    create: 'Crear',
    clearanceStandard: 'Estándar de Acreditación',
    activeUsers: 'Usuarios Activos',
  }
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    return localStorage.getItem('sentinel_language') || 'en';
  });

  const changeLanguage = (newLang) => {
    setLanguageState(newLang);
    localStorage.setItem('sentinel_language', newLang);
  };

  const t = (key) => {
    const dict = translations[language] || translations.en;
    return dict[key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export default LanguageContext;
