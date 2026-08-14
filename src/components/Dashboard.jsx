import React, { useContext, useState } from 'react';
import { TicketContext, ROLES, STAGES } from '../context/TicketContext';
import TicketDetail from './TicketDetail';
import TicketForm from './TicketForm';

const Dashboard = () => {
  const { tickets, currentRole, selectedTicket, setSelectedTicket } = useContext(TicketContext);
  const [isCreating, setIsCreating] = useState(false);

  // Filter tickets based on role (simple logic for now to show relevant tickets)
  const getVisibleTickets = () => {
    switch (currentRole) {
      case ROLES.CUSTOMER:
        return tickets; // Sees all their own tickets (assuming they created them)
      case ROLES.OPS:
        return tickets.filter(t => [STAGES.RAISED, STAGES.VALIDATED, STAGES.ALLOCATED].includes(t.status) || true); // Sees all
      case ROLES.ENGINEER:
        return tickets.filter(t => [STAGES.ALLOCATED, STAGES.ASSESSED, STAGES.RECOMMENDED].includes(t.status));
      case ROLES.CUSTODIAN:
        return tickets.filter(t => [STAGES.RECOMMENDED, STAGES.APPROVED].includes(t.status));
      case ROLES.TECHNICIAN:
        return tickets.filter(t => [STAGES.APPROVED, STAGES.EXECUTED].includes(t.status));
      default:
        return tickets;
    }
  };

  const visibleTickets = getVisibleTickets();

  const getStatusBadgeClass = (status) => {
    if (status === STAGES.CLOSED) return 'badge-gray';
    if ([STAGES.RAISED, STAGES.VALIDATED, STAGES.ALLOCATED].includes(status)) return 'badge-yellow';
    if ([STAGES.ASSESSED, STAGES.RECOMMENDED, STAGES.APPROVED].includes(status)) return 'badge-blue';
    if (status === STAGES.EXECUTED) return 'badge-green';
    return 'badge-gray';
  };

  if (isCreating) {
    return <TicketForm onCancel={() => setIsCreating(false)} />;
  }

  if (selectedTicket) {
    return <TicketDetail />;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ margin: 0 }}>My Tickets</h2>
        {currentRole === ROLES.CUSTOMER && (
          <button className="btn btn-primary" onClick={() => setIsCreating(true)}>
            Raise New Ticket
          </button>
        )}
      </div>

      <div className="card">
        {visibleTickets.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem 0' }}>No tickets available for this role.</p>
        ) : (
          <div className="ticket-list">
            {visibleTickets.map(ticket => (
              <div key={ticket.id} className="ticket-item" onClick={() => setSelectedTicket(ticket)}>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{ticket.id}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    {ticket.defectCategory} - {ticket.defectSubType} | {ticket.siteAddress}
                  </div>
                </div>
                <div className={`badge ${getStatusBadgeClass(ticket.status)}`}>
                  {ticket.status}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
