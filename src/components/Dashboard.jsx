import React, { useContext, useState } from 'react';
import { TicketContext, ROLES, STAGES } from '../context/TicketContext';
import TicketDetail from './TicketDetail';
import TicketForm from './TicketForm';

const Dashboard = () => {
  const { tickets, currentRole, selectedTicket, setSelectedTicket } = useContext(TicketContext);
  const [isCreating, setIsCreating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Filter tickets based on role (simple logic for now to show relevant tickets)
  const getVisibleTickets = () => {
    let filtered = tickets;
    switch (currentRole) {
      case ROLES.CUSTOMER:
        filtered = tickets;
        break;
      case ROLES.OPS:
        filtered = tickets; // Sees all
        break;
      case ROLES.ENGINEER:
        filtered = tickets.filter(t => [STAGES.ALLOCATED, STAGES.ASSESSED, STAGES.RECOMMENDED].includes(t.status));
        break;
      case ROLES.CUSTODIAN:
        filtered = tickets.filter(t => [STAGES.RECOMMENDED, STAGES.APPROVED].includes(t.status));
        break;
      case ROLES.TECHNICIAN:
        filtered = tickets.filter(t => [STAGES.APPROVED, STAGES.EXECUTED].includes(t.status));
        break;
    }

    if (statusFilter === 'OPEN') {
      filtered = filtered.filter(t => t.status !== STAGES.CLOSED);
    } else if (statusFilter === 'CLOSED') {
      filtered = filtered.filter(t => t.status === STAGES.CLOSED);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(t => 
        t.id.toLowerCase().includes(term) || 
        t.siteAddress?.toLowerCase().includes(term) ||
        t.defectCategory?.toLowerCase().includes(term)
      );
    }

    return filtered;
  };

  const visibleTickets = getVisibleTickets();

  const getStatusBadgeClass = (status) => {
    if (status === STAGES.CLOSED) return 'badge-gray';
    if ([STAGES.RAISED, STAGES.VALIDATED, STAGES.ALLOCATED].includes(status)) return 'badge-yellow';
    if ([STAGES.ASSESSED, STAGES.RECOMMENDED, STAGES.APPROVED].includes(status)) return 'badge-blue';
    if (status === STAGES.EXECUTED) return 'badge-green';
    return 'badge-gray';
  };

  const kpis = {
    total: visibleTickets.length,
    pending: visibleTickets.filter(t => t.status !== STAGES.CLOSED).length,
    closed: visibleTickets.filter(t => t.status === STAGES.CLOSED).length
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

      <div className="grid-2" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '1.5rem' }}>
        <div className="card" style={{ marginBottom: 0, padding: '1rem', borderTop: '3px solid var(--secondary-color)' }}>
          <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Total Tickets</div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>{kpis.total}</div>
        </div>
        <div className="card" style={{ marginBottom: 0, padding: '1rem', borderTop: '3px solid var(--primary-color)' }}>
          <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Pending Action</div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--primary-color)' }}>{kpis.pending}</div>
        </div>
        <div className="card" style={{ marginBottom: 0, padding: '1rem', borderTop: '3px solid var(--text-secondary)' }}>
          <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 700 }}>Closed Tickets</div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-secondary)' }}>{kpis.closed}</div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
          <input 
            type="text" 
            className="form-control" 
            placeholder="Search by ID, Address, or Category..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{ flex: 1 }}
          />
          <select 
            className="form-control" 
            value={statusFilter} 
            onChange={e => setStatusFilter(e.target.value)}
            style={{ width: '150px' }}
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open Only</option>
            <option value="CLOSED">Closed Only</option>
          </select>
        </div>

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
