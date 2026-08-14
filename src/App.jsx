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
  return (
    <div className="app-container">
      <Header />
      <main className="main-content">
        <Dashboard />
      </main>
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
