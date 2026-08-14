import React, { createContext, useState, useEffect } from 'react';

export const ROLES = {
  CUSTOMER: 'Customer / Installer',
  OPS: 'FENICE Ops Team',
  ENGINEER: 'Site Engineer',
  CUSTODIAN: 'FENICE Custodian',
  TECHNICIAN: 'Technician',
};

export const STAGES = {
  RAISED: 'Raised',
  VALIDATED: 'Validated',
  ALLOCATED: 'Allocated',
  ASSESSED: 'Assessed',
  RECOMMENDED: 'Recommended',
  APPROVED: 'Approved',
  EXECUTED: 'Executed',
  CLOSED: 'Closed'
};

const initialMockTickets = [
  {
    id: 'FEN-202310-00001',
    status: STAGES.RAISED,
    raiserType: 'Customer',
    raiserName: 'John Doe',
    moduleSerial: 'EMMV-9921-A',
    installationDate: '2023-01-15',
    defectCategory: 'Visual',
    defectSubType: 'Glass crack',
    stageObserved: 'Post-Installation-Warranty',
    siteAddress: '123 Solar Way, Bangalore',
    description: 'Noticeable crack on the bottom left corner.',
    // other fields empty
  },
  {
    id: 'FEN-202310-00002',
    status: STAGES.VALIDATED,
    raiserType: 'Installer',
    raiserName: 'Tech Installers Inc.',
    moduleSerial: 'EMMV-1142-B',
    installationDate: '2023-05-20',
    defectCategory: 'Electrical',
    defectSubType: 'Hotspot',
    stageObserved: 'Installation',
    siteAddress: '456 Tech Park, Mumbai',
    description: 'Hotspot detected during initial string testing.',
    validationOutcome: 'Valid',
    reviewerId: 'OPS-101',
  }
];

export const TicketContext = createContext();

export const TicketProvider = ({ children }) => {
  const [tickets, setTickets] = useState(() => {
    const saved = localStorage.getItem('tickets');
    return saved ? JSON.parse(saved) : initialMockTickets;
  });
  const [currentRole, setCurrentRole] = useState(ROLES.CUSTOMER);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    localStorage.setItem('tickets', JSON.stringify(tickets));
  }, [tickets]);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const addTicket = (ticketData) => {
    const newId = `TKT-${new Date().getFullYear()}${(tickets.length + 1).toString().padStart(4, '0')}`;
    const newTicket = {
      ...ticketData,
      id: newId,
      status: STAGES.RAISED,
      createdAt: new Date().toISOString()
    };
    setTickets([newTicket, ...tickets]);
    showToast('Ticket raised successfully!');
  };

  const updateTicket = (id, updates) => {
    setTickets(tickets.map(t => t.id === id ? { ...t, ...updates } : t));
    showToast('Ticket updated successfully!');
    if (selectedTicket && selectedTicket.id === id) {
      setSelectedTicket({ ...selectedTicket, ...updates });
    }
  };

  return (
    <TicketContext.Provider value={{
      tickets,
      currentRole,
      setCurrentRole,
      selectedTicket,
      setSelectedTicket,
      addTicket,
      updateTicket,
      toastMessage,
      showToast
    }}>
      {children}
    </TicketContext.Provider>
  );
};
