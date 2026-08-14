import React, { useContext } from 'react';
import { TicketProvider, TicketContext, ROLES } from './context/TicketContext';
import Dashboard from './components/Dashboard';

const Header = () => {
  const { currentRole, setCurrentRole, setSelectedTicket } = useContext(TicketContext);

  const handleRoleChange = (e) => {
    setCurrentRole(e.target.value);
    setSelectedTicket(null); // Reset view when role changes
  };

  return (
    <header className="header">
      <h1 className="header-title">EMMVEE Ticketing</h1>
      <div className="role-selector">
        <label htmlFor="role" style={{ fontSize: '0.875rem', fontWeight: 500 }}>Active Role:</label>
        <select id="role" value={currentRole} onChange={handleRoleChange}>
          {Object.values(ROLES).map(role => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>
      </div>
    </header>
  );
};

function AppContent() {
  const { toastMessage } = useContext(TicketContext);

  return (
    <div className="app-container">
      <Header />
      <main className="main-content">
        <Dashboard />
      </main>
      
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          backgroundColor: toastMessage.type === 'error' ? '#ef4444' : '#10b981',
          color: 'white',
          padding: '12px 24px',
          borderRadius: '4px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          zIndex: 9999,
          fontWeight: 600,
          animation: 'slideIn 0.3s ease-out'
        }}>
          {toastMessage.message}
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <TicketProvider>
      <AppContent />
    </TicketProvider>
  );
}

export default App;
