import React, { useContext, useState, useRef } from 'react';
import { TicketContext, ROLES, STAGES } from '../context/TicketContext';
import { fileToBase64 } from './TicketForm';

const DEFECT_TYPES = ['Glass crack', 'Frame damage', 'Discolouration', 'Delamination', 'Back-sheet damage', 'Hotspot', 'Output under-performance', 'Junction box fault', 'Wiring/connector fault', 'Ground fault'];

const DEFECT_SUBTYPES = {
  Visual: ['Glass crack', 'Frame damage', 'Discolouration', 'Delamination', 'Back-sheet damage'],
  Electrical: ['Hotspot', 'Output under-performance', 'Junction box fault', 'Wiring/connector fault', 'Ground fault', 'Other']
};

const AttachmentsList = ({ files }) => {
  if (!files || files.length === 0) return <span>None</span>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
      {files.map((f, i) => (
        <a key={i} href={f.data} download={f.name} target="_blank" rel="noreferrer" style={{ color: 'var(--primary-color)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          📄 {f.name}
        </a>
      ))}
    </div>
  );
};

const TicketDetail = () => {
  const { currentRole, selectedTicket, setSelectedTicket, updateTicket } = useContext(TicketContext);
  const t = selectedTicket;
  
  // Local state for forms at various stages (initialized with ticket data if present)
  const [stage1Data, setStage1Data] = useState({
    raiserType: t?.raiserType || 'Customer', raiserName: t?.raiserName || '', distributorId: t?.distributorId || '', moduleSerial: t?.moduleSerial || '',
    installationDate: t?.installationDate || '', defectCategory: t?.defectCategory || 'Visual', defectSubType: t?.defectSubType || '', stageObserved: t?.stageObserved || 'Goods Receipt',
    siteAddress: t?.siteAddress || '', geoCoordinates: t?.geoCoordinates || '', description: t?.description || ''
  });

  const [validationData, setValidationData] = useState(t?.validation || { 
    fieldsPresent: true, warrantyActive: true, mediaAttached: true, outcome: 'Valid', reviewerId: 'OPS-' + Math.floor(Math.random() * 1000), queryNotes: ''
  });
  const [allocationData, setAllocationData] = useState(t?.allocation || { 
    resourceType: 'In-house Technician', resourceId: '', targetVisitDate: '', checklistJb: true, checklistSealant: true, checklistPotting: true
  });
  const [assessmentData, setAssessmentData] = useState(t?.assessment || { 
    visitDateTime: '', warrantyType: 'Product (12yr)', defectConfirmed: true, confirmedDefects: [], observationNotes: '', recommendedAction: 'Repair', partsRequired: '', costEstimate: '', justificationNotes: '', attachments: []
  });
  const [approvalData, setApprovalData] = useState(t?.approval || { 
    decision: 'Approved for Repairs', notes: '', custodianName: 'Admin Custodian', approvalDate: new Date().toISOString().split('T')[0]
  });
  const [executionData, setExecutionData] = useState(t?.execution || { 
    executionDate: new Date().toISOString().split('T')[0], actionTaken: '', partsUsed: '', replacementSerial: '', attachments: []
  });
  const [closureData, setClosureData] = useState(t?.closure || { 
    customerSignOff: false, satisfaction: 5, notes: '', closureOutcome: 'Closed', closureDate: new Date().toISOString().split('T')[0]
  });

  const [isUploading, setIsUploading] = useState(false);
  const [editModes, setEditModes] = useState({}); 
  
  const receiptRef = useRef(null);

  if (!t) return null;

  const handleAction = (newStatus, updates = {}) => {
    updateTicket(t.id, { status: newStatus || t.status, ...updates });
  };

  const handleEditSave = (stageKey, dataKey, data) => {
    if (stageKey === 'stage1') {
      updateTicket(t.id, { ...data });
    } else {
      updateTicket(t.id, { [dataKey]: data });
    }
    setEditModes(prev => ({ ...prev, [stageKey]: false }));
  };

  const toggleEdit = (stageKey) => setEditModes(prev => ({ ...prev, [stageKey]: !prev[stageKey] }));

  const handleDefectChange = (defect) => {
    setAssessmentData(prev => {
      const arr = prev.confirmedDefects;
      if (arr.includes(defect)) return { ...prev, confirmedDefects: arr.filter(d => d !== defect) };
      return { ...prev, confirmedDefects: [...arr, defect] };
    });
  };

  const handleUpload = async (e, setter) => {
    setIsUploading(true);
    const files = Array.from(e.target.files);
    const base64Files = [];
    for (let file of files) {
      if (file.size > 2 * 1024 * 1024) continue;
      base64Files.push({ name: file.name, type: file.type, data: await fileToBase64(file) });
    }
    setter(prev => ({ ...prev, attachments: [...prev.attachments, ...base64Files] }));
    setIsUploading(false);
  };

  const downloadReceipt = () => {
    const receiptText = `
=========================================
      EMMVEE TICKET SUMMARY RECEIPT      
=========================================

Ticket ID: ${t.id}
Status: ${t.status}
Date: ${new Date().toLocaleString()}

--- 1. TICKET DETAILS ---
Raiser: ${t.raiserName} (${t.raiserType})
Distributor ID: ${t.distributorId || 'N/A'}
Module Serial: ${t.moduleSerial}
Category: ${t.defectCategory} - ${t.defectSubType}
Stage Observed: ${t.stageObserved}
Site Address: ${t.siteAddress}
Geo-coordinates: ${t.geoCoordinates || 'N/A'}
Description: ${t.description}
Installation Date: ${t.installationDate || 'N/A'}

--- 2. VALIDATION ---
Outcome: ${t.validation?.outcome || 'N/A'}
Reviewer ID: ${t.validation?.reviewerId || 'N/A'}
Notes: ${t.validation?.queryNotes || 'N/A'}

--- 3. ALLOCATION ---
Resource: ${t.allocation?.resourceType} (${t.allocation?.resourceId})
Visit Date: ${t.allocation?.targetVisitDate}

--- 4 & 5. ASSESSMENT & RECOMMENDATION ---
Visit Date: ${t.assessment?.visitDateTime || 'N/A'}
Confirmed Defects: ${t.assessment?.confirmedDefects?.join(', ') || 'N/A'}
Recommended Action: ${t.assessment?.recommendedAction || 'N/A'}
Cost Estimate: ₹${t.assessment?.costEstimate || '0'}
Justification: ${t.assessment?.justificationNotes || 'N/A'}

--- 6. APPROVAL ---
Decision: ${t.approval?.decision || 'N/A'}
Approved By: ${t.approval?.custodianName || 'N/A'}
Approval Date: ${t.approval?.approvalDate || 'N/A'}
Notes: ${t.approval?.notes || 'N/A'}

--- 7. EXECUTION ---
Execution Date: ${t.execution?.executionDate || 'N/A'}
Action Taken: ${t.execution?.actionTaken || 'N/A'}
Parts/Module: ${t.execution?.partsUsed || t.execution?.replacementSerial || 'N/A'}

--- 8. CLOSURE ---
Satisfaction: ${t.closure?.satisfaction || 'N/A'}/5
Outcome: ${t.closure?.closureOutcome || 'N/A'}
Notes: ${t.closure?.notes || 'N/A'}
Date: ${t.closure?.closureDate || 'N/A'}

=========================================
    Thank you for choosing EMMVEE!       
=========================================`;

    const blob = new Blob([receiptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Ticket_Receipt_${t.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Status index for logic
  const stagesList = [STAGES.RAISED, STAGES.VALIDATED, STAGES.ALLOCATED, STAGES.ASSESSED, STAGES.RECOMMENDED, STAGES.APPROVED, STAGES.EXECUTED, STAGES.CLOSED];
  const currStageIdx = stagesList.indexOf(t.status);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <button className="btn btn-secondary" onClick={() => setSelectedTicket(null)}>
          &larr; Back to Dashboard
        </button>
        {t.status === STAGES.CLOSED && (
          <button className="btn btn-primary" onClick={downloadReceipt}>Download Summary Receipt</button>
        )}
      </div>

      {/* PROGRESS STEPPER */}
      <div className="card no-print" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', overflowX: 'auto' }}>
        {stagesList.map((stage, idx) => {
          const isCompleted = currStageIdx > idx;
          const isActive = currStageIdx === idx;
          return (
            <div key={stage} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '80px', opacity: (isCompleted || isActive) ? 1 : 0.4 }}>
              <div style={{ 
                width: '24px', height: '24px', borderRadius: '12px', 
                backgroundColor: isActive ? 'var(--primary-color)' : isCompleted ? 'var(--secondary-color)' : 'var(--border-color)',
                color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold',
                marginBottom: '0.25rem'
              }}>
                {isCompleted ? '✓' : (idx + 1)}
              </div>
              <div style={{ fontSize: '10px', textAlign: 'center', fontWeight: isActive ? 700 : 500, color: isActive ? 'var(--primary-color)' : 'var(--text-secondary)' }}>
                {stage}
              </div>
            </div>
          );
        })}
      </div>

      <div ref={receiptRef}>
        
        {/* STAGE 1: TICKET DETAILS */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
            <div>
              <h2 className="stage-title" style={{ border: 'none', padding: 0, margin: '0 0 0.5rem 0' }}>Ticket: {t.id}</h2>
              <div className="badge badge-blue">{t.status}</div>
            </div>
            {currentRole === ROLES.OPS && !editModes.stage1 && (
              <button className="btn btn-secondary no-print" onClick={() => toggleEdit('stage1')}>Edit Ticket Info</button>
            )}
          </div>

          {editModes.stage1 ? (
            <div className="grid-2">
              <div className="form-group">
                <label>Ticket Raiser Type</label>
                <select className="form-control" value={stage1Data.raiserType} onChange={e => setStage1Data({...stage1Data, raiserType: e.target.value})}>
                  <option value="Customer">End Customer</option><option value="Installer">Installer</option><option value="Distributor">Distributor</option>
                </select>
              </div>
              <div className="form-group"><label>Name & Contact</label><input type="text" className="form-control" value={stage1Data.raiserName} onChange={e => setStage1Data({...stage1Data, raiserName: e.target.value})} /></div>
              <div className="form-group"><label>Distributor ID</label><input type="text" className="form-control" value={stage1Data.distributorId} onChange={e => setStage1Data({...stage1Data, distributorId: e.target.value})} /></div>
              <div className="form-group"><label>Module Serial Number</label><input type="text" className="form-control" value={stage1Data.moduleSerial} onChange={e => setStage1Data({...stage1Data, moduleSerial: e.target.value})} /></div>
              <div className="form-group">
                <label>Defect Category</label>
                <select className="form-control" value={stage1Data.defectCategory} onChange={e => {
                  setStage1Data({...stage1Data, defectCategory: e.target.value, defectSubType: DEFECT_SUBTYPES[e.target.value][0]});
                }}>
                  <option value="Visual">Visual</option><option value="Electrical">Electrical</option>
                </select>
              </div>
              <div className="form-group">
                <label>Defect Sub-Type</label>
                <select className="form-control" value={stage1Data.defectSubType} onChange={e => setStage1Data({...stage1Data, defectSubType: e.target.value})}>
                  {DEFECT_SUBTYPES[stage1Data.defectCategory].map(type => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Defect Stage Observed</label>
                <select className="form-control" value={stage1Data.stageObserved} onChange={e => setStage1Data({...stage1Data, stageObserved: e.target.value})}>
                  <option value="Goods Receipt">Goods Receipt</option><option value="Installation">Installation</option><option value="Post-Installation-Warranty">Post-Installation-Warranty</option>
                </select>
              </div>
              <div className="form-group"><label>Installation Date</label><input type="date" className="form-control" value={stage1Data.installationDate} onChange={e => setStage1Data({...stage1Data, installationDate: e.target.value})} /></div>
              <div className="form-group"><label>Site Address</label><input type="text" className="form-control" value={stage1Data.siteAddress} onChange={e => setStage1Data({...stage1Data, siteAddress: e.target.value})} /></div>
              <div className="form-group"><label>Geo-coordinates</label><input type="text" className="form-control" value={stage1Data.geoCoordinates} onChange={e => setStage1Data({...stage1Data, geoCoordinates: e.target.value})} /></div>
              <div className="form-group"><label>Description</label><textarea className="form-control" value={stage1Data.description} onChange={e => setStage1Data({...stage1Data, description: e.target.value})}></textarea></div>
              <div className="form-group" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                <button className="btn btn-primary" onClick={() => handleEditSave('stage1', null, stage1Data)}>Save Changes</button>
                <button className="btn btn-secondary" onClick={() => toggleEdit('stage1')}>Cancel</button>
              </div>
            </div>
          ) : (
            <div className="grid-2">
              <div>
                <p><strong>Raiser:</strong> {t.raiserName} ({t.raiserType})</p>
                <p><strong>Distributor ID:</strong> {t.distributorId || 'N/A'}</p>
                <p><strong>Module Serial:</strong> {t.moduleSerial}</p>
                <p><strong>Category:</strong> {t.defectCategory} - {t.defectSubType}</p>
                <p><strong>Stage Observed:</strong> {t.stageObserved}</p>
              </div>
              <div>
                <p><strong>Site Address:</strong> {t.siteAddress}</p>
                <p><strong>Geo-coordinates:</strong> {t.geoCoordinates || 'N/A'}</p>
                <p><strong>Description:</strong> {t.description}</p>
                <p><strong>Installation Date:</strong> {t.installationDate || 'N/A'}</p>
                <div className="no-print">
                  <strong>Original Attachments:</strong>
                  <AttachmentsList files={t.attachments} />
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Render Completed Stages & Forms */}

        {/* STAGE 2: VALIDATION */}
        {(t.validation || (currentRole === ROLES.OPS && t.status === STAGES.RAISED)) && (
          <div className="card" style={{ borderLeft: '4px solid var(--primary-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <h3 className="stage-title">Stage 2: Validation</h3>
              {t.validation && currentRole === ROLES.OPS && !editModes.validation && <button className="btn btn-secondary no-print" onClick={() => toggleEdit('validation')}>Edit</button>}
            </div>

            {(!t.validation || editModes.validation) ? (
              <>
                <div className="grid-2" style={{ marginBottom: '1rem' }}>
                  <div>
                    <strong>Validation Checklist</strong>
                    <div style={{ marginTop: '0.5rem' }}>
                      <label style={{ display: 'block' }}><input type="checkbox" checked={validationData.fieldsPresent} onChange={e => setValidationData({...validationData, fieldsPresent: e.target.checked})} /> Mandatory fields present</label>
                      <label style={{ display: 'block' }}><input type="checkbox" checked={validationData.warrantyActive} onChange={e => setValidationData({...validationData, warrantyActive: e.target.checked})} /> Warranty window active</label>
                      <label style={{ display: 'block' }}><input type="checkbox" checked={validationData.mediaAttached} onChange={e => setValidationData({...validationData, mediaAttached: e.target.checked})} /> Media attached</label>
                    </div>
                  </div>
                  <div>
                    <p><strong>Duplicate Check Result:</strong> <span className="badge badge-green">No Match Found</span></p>
                    <div className="form-group" style={{ marginTop: '0.5rem' }}>
                      <label>Reviewer ID</label>
                      <input type="text" className="form-control" value={validationData.reviewerId} readOnly />
                    </div>
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label>Validation Outcome</label>
                    <select className="form-control" value={validationData.outcome} onChange={e => setValidationData({...validationData, outcome: e.target.value})}>
                      <option value="Valid">Valid</option>
                      <option value="Incomplete">Incomplete</option>
                      <option value="Out-of-Warranty">Out-of-Warranty</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Internal Flag/Query Notes</label>
                    <textarea className="form-control" style={{ minHeight: '40px' }} value={validationData.queryNotes} onChange={e => setValidationData({...validationData, queryNotes: e.target.value})}></textarea>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  {editModes.validation ? (
                    <>
                      <button className="btn btn-primary" onClick={() => handleEditSave('validation', 'validation', validationData)}>Save Changes</button>
                      <button className="btn btn-secondary" onClick={() => toggleEdit('validation')}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <button className="btn btn-primary" onClick={() => handleAction(STAGES.VALIDATED, { validation: validationData })}>Mark as {validationData.outcome}</button>
                      <button className="btn btn-secondary" onClick={() => handleAction(STAGES.CLOSED, { validationOutcome: 'Bounced/Rejected' })}>Return to Raiser</button>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="grid-2">
                <p><strong>Outcome:</strong> {t.validation.outcome}</p>
                <p><strong>Reviewer ID:</strong> {t.validation.reviewerId}</p>
                <p><strong>Notes:</strong> {t.validation.queryNotes}</p>
              </div>
            )}
          </div>
        )}

        {/* STAGE 3: ALLOCATION */}
        {(t.allocation || (currentRole === ROLES.OPS && t.status === STAGES.VALIDATED)) && (
          <div className="card" style={{ borderLeft: '4px solid var(--primary-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <h3 className="stage-title">Stage 3: Allocation</h3>
              {t.allocation && currentRole === ROLES.OPS && !editModes.allocation && <button className="btn btn-secondary no-print" onClick={() => toggleEdit('allocation')}>Edit</button>}
            </div>

            {(!t.allocation || editModes.allocation) ? (
              <>
                <div className="grid-2">
                  <div className="form-group">
                    <label>Resource Type</label>
                    <select className="form-control" value={allocationData.resourceType} onChange={e => setAllocationData({...allocationData, resourceType: e.target.value})}>
                      <option>In-house Technician</option>
                      <option>Empanelled Freelancer</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Resource ID / Reference</label>
                    <input type="text" className="form-control" value={allocationData.resourceId} onChange={e => setAllocationData({...allocationData, resourceId: e.target.value})} required />
                  </div>
                </div>
                <div className="form-group">
                  <strong>Checklist as per inputs:</strong>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                    <label><input type="checkbox" checked={allocationData.checklistJb} onChange={e => setAllocationData({...allocationData, checklistJb: e.target.checked})} /> Junction Box</label>
                    <label><input type="checkbox" checked={allocationData.checklistSealant} onChange={e => setAllocationData({...allocationData, checklistSealant: e.target.checked})} /> Sealant</label>
                    <label><input type="checkbox" checked={allocationData.checklistPotting} onChange={e => setAllocationData({...allocationData, checklistPotting: e.target.checked})} /> Potting Mix</label>
                  </div>
                </div>
                <div className="form-group" style={{ maxWidth: '300px' }}>
                  <label>Target Visit Date</label>
                  <input type="date" className="form-control" value={allocationData.targetVisitDate} onChange={e => setAllocationData({...allocationData, targetVisitDate: e.target.value})} required />
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  {editModes.allocation ? (
                    <>
                      <button className="btn btn-primary" onClick={() => handleEditSave('allocation', 'allocation', allocationData)}>Save Changes</button>
                      <button className="btn btn-secondary" onClick={() => toggleEdit('allocation')}>Cancel</button>
                    </>
                  ) : (
                    <button className="btn btn-primary" onClick={() => handleAction(STAGES.ALLOCATED, { allocation: allocationData, allocationStatus: 'Assigned' })}>Assign Technician</button>
                  )}
                </div>
              </>
            ) : (
              <div className="grid-2">
                <p><strong>Resource:</strong> {t.allocation.resourceType} ({t.allocation.resourceId})</p>
                <p><strong>Visit Date:</strong> {t.allocation.targetVisitDate}</p>
                <p><strong>Checklist items:</strong> JB: {t.allocation.checklistJb?'Y':'N'}, Sealant: {t.allocation.checklistSealant?'Y':'N'}, Potting: {t.allocation.checklistPotting?'Y':'N'}</p>
              </div>
            )}
          </div>
        )}

        {/* STAGES 4 & 5: ASSESSMENT & RECOMMENDATION */}
        {(t.assessment || (currentRole === ROLES.ENGINEER && t.status === STAGES.ALLOCATED)) && (
          <div className="card" style={{ borderLeft: '4px solid var(--primary-color)' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <h3 className="stage-title">Stage 4 & 5: Assessment & Recommendation</h3>
              {t.assessment && currentRole === ROLES.ENGINEER && !editModes.assessment && <button className="btn btn-secondary no-print" onClick={() => toggleEdit('assessment')}>Edit</button>}
            </div>

            {(!t.assessment || editModes.assessment) ? (
              <>
                <div className="grid-2">
                  <div className="form-group">
                    <label>Visit Date & Time</label>
                    <input type="datetime-local" className="form-control" value={assessmentData.visitDateTime} onChange={e => setAssessmentData({...assessmentData, visitDateTime: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Warranty Type Applicable</label>
                    <select className="form-control" value={assessmentData.warrantyType} onChange={e => setAssessmentData({...assessmentData, warrantyType: e.target.value})}>
                      <option>Product (12yr)</option>
                      <option>Performance (30yr)</option>
                      <option>Not Applicable</option>
                    </select>
                  </div>
                </div>
                
                <div className="form-group">
                  <label>Observation Notes</label>
                  <textarea className="form-control" style={{ minHeight: '60px' }} value={assessmentData.observationNotes} onChange={e => setAssessmentData({...assessmentData, observationNotes: e.target.value})}></textarea>
                </div>
                
                <div className="form-group no-print">
                  <label>Site Photos/Videos {isUploading && '(Uploading...)'}</label>
                  <input type="file" className="form-control" multiple onChange={e => handleUpload(e, setAssessmentData)} />
                  {assessmentData.attachments.length > 0 && <AttachmentsList files={assessmentData.attachments} />}
                </div>

                <div className="form-group">
                  <label>Defect Confirmed on Site? <input type="checkbox" checked={assessmentData.defectConfirmed} onChange={e => setAssessmentData({...assessmentData, defectConfirmed: e.target.checked})} /></label>
                  {assessmentData.defectConfirmed && (
                    <div style={{ padding: '1rem', background: '#f1f5f9', borderRadius: '4px', marginTop: '0.5rem' }}>
                      <p style={{ margin: '0 0 0.5rem 0', fontWeight: 500 }}>Type of Defects:</p>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                        {DEFECT_TYPES.map(def => (
                          <label key={def}><input type="checkbox" checked={assessmentData.confirmedDefects.includes(def)} onChange={() => handleDefectChange(def)} /> {def}</label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {assessmentData.defectConfirmed && (
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '1rem' }}>
                    <h4 style={{ margin: '0 0 1rem 0' }}>Recommendation</h4>
                    <div className="grid-2">
                      <div className="form-group">
                        <label>Recommended Action</label>
                        <select className="form-control" value={assessmentData.recommendedAction} onChange={e => setAssessmentData({...assessmentData, recommendedAction: e.target.value})}>
                          <option>Repair</option>
                          <option>Part Replacement</option>
                          <option>Full Module Replacement</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Cost Estimate (outside warranty)</label>
                        <input type="number" className="form-control" value={assessmentData.costEstimate} onChange={e => setAssessmentData({...assessmentData, costEstimate: e.target.value})} placeholder="₹" />
                      </div>
                    </div>
                    {(assessmentData.recommendedAction === 'Repair' || assessmentData.recommendedAction === 'Part Replacement') && (
                      <div className="form-group">
                        <label>Parts Required</label>
                        <input type="text" className="form-control" value={assessmentData.partsRequired} onChange={e => setAssessmentData({...assessmentData, partsRequired: e.target.value})} />
                      </div>
                    )}
                    <div className="form-group">
                      <label>Justification Notes</label>
                      <textarea className="form-control" value={assessmentData.justificationNotes} onChange={e => setAssessmentData({...assessmentData, justificationNotes: e.target.value})}></textarea>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  {editModes.assessment ? (
                    <>
                      <button className="btn btn-primary" onClick={() => handleEditSave('assessment', 'assessment', assessmentData)}>Save Changes</button>
                      <button className="btn btn-secondary" onClick={() => toggleEdit('assessment')}>Cancel</button>
                    </>
                  ) : assessmentData.defectConfirmed ? (
                    <button className="btn btn-primary" onClick={() => handleAction(STAGES.RECOMMENDED, { assessment: assessmentData })} disabled={isUploading}>Submit Recommendation</button>
                  ) : (
                    <button className="btn btn-secondary" onClick={() => handleAction(STAGES.CLOSED, { closureOutcome: 'No-Defect Found' })}>Close as No-Defect</button>
                  )}
                </div>
              </>
            ) : (
              <div className="grid-2">
                <p><strong>Visit Date:</strong> {t.assessment.visitDateTime}</p>
                <p><strong>Confirmed Defects:</strong> {t.assessment.confirmedDefects?.join(', ')}</p>
                <p><strong>Recommended Action:</strong> {t.assessment.recommendedAction}</p>
                <p><strong>Cost Estimate:</strong> ₹{t.assessment.costEstimate}</p>
                <p><strong>Justification:</strong> {t.assessment.justificationNotes}</p>
              </div>
            )}
          </div>
        )}

        {/* STAGE 6: APPROVAL */}
        {(t.approval || (currentRole === ROLES.CUSTODIAN && t.status === STAGES.RECOMMENDED)) && (
          <div className="card" style={{ borderLeft: '4px solid var(--primary-color)' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <h3 className="stage-title">Stage 6: Approval</h3>
              {t.approval && currentRole === ROLES.CUSTODIAN && !editModes.approval && <button className="btn btn-secondary no-print" onClick={() => toggleEdit('approval')}>Edit</button>}
            </div>

            {(!t.approval || editModes.approval) ? (
              <>
                <div className="grid-2">
                  <div className="form-group">
                    <label>Approval Decision</label>
                    <select className="form-control" value={approvalData.decision} onChange={e => setApprovalData({...approvalData, decision: e.target.value})}>
                      <option>Approved for Repairs</option>
                      <option>Approved for Replacement</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Approval Date</label>
                    <input type="date" className="form-control" value={approvalData.approvalDate} onChange={e => setApprovalData({...approvalData, approvalDate: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Approved By (Custodian ID & Name)</label>
                    <input type="text" className="form-control" value={approvalData.custodianName} onChange={e => setApprovalData({...approvalData, custodianName: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Approval Notes</label>
                    <textarea className="form-control" style={{ minHeight: '60px' }} value={approvalData.notes} onChange={e => setApprovalData({...approvalData, notes: e.target.value})}></textarea>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  {editModes.approval ? (
                     <>
                       <button className="btn btn-primary" onClick={() => handleEditSave('approval', 'approval', approvalData)}>Save Changes</button>
                       <button className="btn btn-secondary" onClick={() => toggleEdit('approval')}>Cancel</button>
                     </>
                  ) : (
                    <>
                      <button className="btn btn-primary" onClick={() => handleAction(STAGES.APPROVED, { approval: approvalData })}>Approve & Generate Form</button>
                      <button className="btn btn-secondary" onClick={() => handleAction(STAGES.ALLOCATED, { approval: { status: 'Rejected' }})}>Reject</button>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="grid-2">
                <p><strong>Decision:</strong> {t.approval.decision}</p>
                <p><strong>Approved By:</strong> {t.approval.custodianName}</p>
                <p><strong>Approval Date:</strong> {t.approval.approvalDate}</p>
                <p><strong>Notes:</strong> {t.approval.notes}</p>
              </div>
            )}
          </div>
        )}

        {/* STAGE 7: EXECUTION */}
        {(t.execution || (currentRole === ROLES.TECHNICIAN && t.status === STAGES.APPROVED)) && (
          <div className="card" style={{ borderLeft: '4px solid var(--primary-color)' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <h3 className="stage-title">Stage 7: Resolution Execution</h3>
              {t.execution && currentRole === ROLES.TECHNICIAN && !editModes.execution && <button className="btn btn-secondary no-print" onClick={() => toggleEdit('execution')}>Edit</button>}
            </div>

            {(!t.execution || editModes.execution) ? (
              <>
                <div className="grid-2">
                  <div className="form-group">
                    <label>Execution Date</label>
                    <input type="date" className="form-control" value={executionData.executionDate} onChange={e => setExecutionData({...executionData, executionDate: e.target.value})} />
                  </div>
                  {t.approval?.decision === 'Approved for Replacement' && (
                    <div className="form-group">
                      <label>Replacement Module Serial</label>
                      <input type="text" className="form-control" value={executionData.replacementSerial} onChange={e => setExecutionData({...executionData, replacementSerial: e.target.value})} required />
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label>Action Taken / Work Done</label>
                  <textarea className="form-control" style={{ minHeight: '60px' }} value={executionData.actionTaken} onChange={e => setExecutionData({...executionData, actionTaken: e.target.value})}></textarea>
                </div>
                {t.approval?.decision === 'Approved for Repairs' && (
                  <div className="form-group">
                    <label>Parts Used (Texts with Quantity)</label>
                    <input type="text" className="form-control" value={executionData.partsUsed} onChange={e => setExecutionData({...executionData, partsUsed: e.target.value})} />
                  </div>
                )}
                <div className="form-group no-print">
                  <label>Completion Photos/Videos {isUploading && '(Uploading...)'}</label>
                  <input type="file" className="form-control" multiple onChange={e => handleUpload(e, setExecutionData)} />
                  {executionData.attachments.length > 0 && <AttachmentsList files={executionData.attachments} />}
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  {editModes.execution ? (
                    <>
                      <button className="btn btn-primary" onClick={() => handleEditSave('execution', 'execution', executionData)}>Save Changes</button>
                      <button className="btn btn-secondary" onClick={() => toggleEdit('execution')}>Cancel</button>
                    </>
                  ) : (
                    <button className="btn btn-primary" onClick={() => handleAction(STAGES.EXECUTED, { execution: executionData })} disabled={isUploading}>Submit Execution</button>
                  )}
                </div>
              </>
            ) : (
              <div className="grid-2">
                <p><strong>Execution Date:</strong> {t.execution.executionDate}</p>
                <p><strong>Action Taken:</strong> {t.execution.actionTaken}</p>
                <p><strong>Parts/Module:</strong> {t.execution.partsUsed || t.execution.replacementSerial}</p>
              </div>
            )}
          </div>
        )}

        {/* STAGE 8: CLOSURE */}
        {(t.closure || (currentRole === ROLES.CUSTOMER && t.status === STAGES.EXECUTED)) && (
          <div className="card" style={{ borderLeft: '4px solid var(--primary-color)' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <h3 className="stage-title">Stage 8: Closure</h3>
              {t.closure && currentRole === ROLES.CUSTOMER && !editModes.closure && <button className="btn btn-secondary no-print" onClick={() => toggleEdit('closure')}>Edit</button>}
            </div>

            {(!t.closure || editModes.closure) ? (
              <>
                <div className="grid-2">
                  <div className="form-group">
                    <label>Satisfaction Rating (1-5)</label>
                    <input type="range" min="1" max="5" className="form-control" value={closureData.satisfaction} onChange={e => setClosureData({...closureData, satisfaction: parseInt(e.target.value)})} />
                    <div style={{ textAlign: 'center', marginTop: '0.5rem', fontWeight: 'bold' }}>{closureData.satisfaction} / 5</div>
                  </div>
                  <div className="form-group">
                    <label>Closure Outcome</label>
                    <select className="form-control" value={closureData.closureOutcome} onChange={e => setClosureData({...closureData, closureOutcome: e.target.value})}>
                      <option value="Closed">Accept & Close</option>
                      <option value="Reopened-Escalated">Dissatisfied - Escalate</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Feedback Notes</label>
                  <textarea className="form-control" style={{ minHeight: '60px' }} value={closureData.notes} onChange={e => setClosureData({...closureData, notes: e.target.value})}></textarea>
                </div>
                <div className="form-group">
                  <label><input type="checkbox" checked={closureData.customerSignOff} onChange={e => setClosureData({...closureData, customerSignOff: e.target.checked})} /> Customer Sign-off (Overall)</label>
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  {editModes.closure ? (
                     <>
                      <button className="btn btn-primary" onClick={() => handleEditSave('closure', 'closure', closureData)}>Save Changes</button>
                      <button className="btn btn-secondary" onClick={() => toggleEdit('closure')}>Cancel</button>
                    </>
                  ) : (
                    <button className="btn btn-primary" disabled={!closureData.customerSignOff} onClick={() => handleAction(closureData.closureOutcome === 'Closed' ? STAGES.CLOSED : STAGES.ALLOCATED, { closure: closureData })}>
                      {closureData.closureOutcome === 'Closed' ? 'Confirm Closure' : 'Submit Escalation'}
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="grid-2">
                <p><strong>Satisfaction:</strong> {t.closure.satisfaction}/5</p>
                <p><strong>Outcome:</strong> {t.closure.closureOutcome}</p>
                <p><strong>Notes:</strong> {t.closure.notes}</p>
                <p><strong>Date:</strong> {t.closure.closureDate}</p>
              </div>
            )}
          </div>
        )}

      {/* COMMENTS SECTION */}
      <div className="card no-print">
        <h3 className="stage-title">Comments / Support</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1rem' }}>
          {(t.comments || []).length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', margin: 0 }}>No comments yet.</p>
          ) : (
            (t.comments || []).map((comment, idx) => (
              <div key={idx} style={{ 
                padding: '0.75rem', 
                borderRadius: 'var(--radius-md)', 
                backgroundColor: comment.role === ROLES.CUSTOMER ? '#f1f5f9' : '#e0f2fe',
                alignSelf: comment.role === ROLES.CUSTOMER ? 'flex-start' : 'flex-end',
                maxWidth: '80%'
              }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                  <strong>{comment.role}</strong> - {new Date(comment.timestamp).toLocaleString()}
                </div>
                <div style={{ whiteSpace: 'pre-wrap' }}>{comment.text}</div>
              </div>
            ))
          )}
        </div>
        
        <div className="form-group" style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
          <textarea 
            className="form-control" 
            style={{ minHeight: '60px', flex: 1 }} 
            placeholder="Type your comment here..."
            id="newCommentText"
          ></textarea>
          <button className="btn btn-primary" onClick={() => {
            const el = document.getElementById('newCommentText');
            if (el.value.trim() === '') return;
            const newComment = { role: currentRole, text: el.value.trim(), timestamp: new Date().toISOString() };
            updateTicket(t.id, { comments: [...(t.comments || []), newComment] });
            el.value = '';
          }}>Post</button>
        </div>
      </div>

      </div>
    </div>
  );
};

export default TicketDetail;
