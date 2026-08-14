import React, { useState, useContext } from 'react';
import { TicketContext } from '../context/TicketContext';

const DEFECT_SUBTYPES = {
  Visual: ['Glass crack', 'Frame damage', 'Discolouration', 'Delamination', 'Back-sheet damage'],
  Electrical: ['Hotspot', 'Output under-performance', 'Junction box fault', 'Wiring/connector fault', 'Ground fault', 'Other']
};

export const fileToBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => resolve(reader.result);
  reader.onerror = error => reject(error);
});

const TicketForm = ({ onCancel }) => {
  const { addTicket } = useContext(TicketContext);
  const [formData, setFormData] = useState({
    raiserType: 'Customer',
    raiserName: '',
    contact: '',
    distributorId: '',
    moduleSerial: '',
    installationDate: '',
    defectCategory: 'Visual',
    defectSubType: DEFECT_SUBTYPES.Visual[0],
    stageObserved: 'Goods Receipt',
    siteAddress: '',
    geoCoordinates: '',
    description: '',
    attachments: [] // { name, type, data }
  });

  const [isUploading, setIsUploading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updates = { [name]: value };
      // Auto-update subtype if category changes
      if (name === 'defectCategory') {
        updates.defectSubType = DEFECT_SUBTYPES[value][0];
      }
      return { ...prev, ...updates };
    });
  };

  const handleFileUpload = async (e) => {
    setIsUploading(true);
    const files = Array.from(e.target.files);
    const base64Files = [];
    
    for (let file of files) {
      // Very basic size limit check for localStorage safety (~2MB)
      if (file.size > 2 * 1024 * 1024) {
        alert(`File ${file.name} is too large. Please keep it under 2MB for this simulation.`);
        continue;
      }
      const data = await fileToBase64(file);
      base64Files.push({ name: file.name, type: file.type, data });
    }
    
    setFormData(prev => ({ ...prev, attachments: [...prev.attachments, ...base64Files] }));
    setIsUploading(false);
  };

  const handleGetLocation = () => {
    // Simulate auto-capture
    setFormData(prev => ({ ...prev, geoCoordinates: '12.9716° N, 77.5946° E' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    addTicket(formData);
    onCancel(); 
  };

  return (
    <div className="card">
      <h2 className="stage-title">Stage 1 - Raise New Defect Ticket</h2>
      <form onSubmit={handleSubmit}>
        <div className="grid-2">
          <div className="form-group">
            <label>Ticket Raiser Type *</label>
            <select name="raiserType" value={formData.raiserType} onChange={handleChange} className="form-control" required>
              <option value="Customer">End Customer</option>
              <option value="Installer">Installer</option>
              <option value="Distributor">Distributor</option>
            </select>
          </div>
          <div className="form-group">
            <label>Name & Contact *</label>
            <input type="text" name="raiserName" value={formData.raiserName} onChange={handleChange} className="form-control" placeholder="Name, Phone, Email" required />
          </div>
          
          <div className="form-group">
            <label>Distributor/Installer ID (Optional)</label>
            <input type="text" name="distributorId" value={formData.distributorId} onChange={handleChange} className="form-control" placeholder="Lookup FENICE master" />
          </div>
          <div className="form-group">
            <label>Module Serial Number *</label>
            <input type="text" name="moduleSerial" value={formData.moduleSerial} onChange={handleChange} className="form-control" required />
          </div>

          <div className="form-group">
            <label>Defect Category *</label>
            <select name="defectCategory" value={formData.defectCategory} onChange={handleChange} className="form-control" required>
              <option value="Visual">Visual</option>
              <option value="Electrical">Electrical</option>
            </select>
          </div>
          <div className="form-group">
            <label>Defect Sub-Type *</label>
            <select name="defectSubType" value={formData.defectSubType} onChange={handleChange} className="form-control" required>
              {DEFECT_SUBTYPES[formData.defectCategory].map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Defect Stage Observed *</label>
            <select name="stageObserved" value={formData.stageObserved} onChange={handleChange} className="form-control" required>
              <option value="Goods Receipt">Goods Receipt</option>
              <option value="Installation">Installation</option>
              <option value="Post-Installation-Warranty">Post-Installation-Warranty</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>Installation Date (Conditional)</label>
            <input type="date" name="installationDate" value={formData.installationDate} onChange={handleChange} className="form-control" />
            <small style={{ color: 'var(--text-secondary)' }}>Required if defect is post-installation.</small>
          </div>

          <div className="form-group">
            <label>Site Address *</label>
            <input type="text" name="siteAddress" value={formData.siteAddress} onChange={handleChange} className="form-control" required />
          </div>
          <div className="form-group">
            <label>Geo-coordinates *</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input type="text" name="geoCoordinates" value={formData.geoCoordinates} onChange={handleChange} className="form-control" placeholder="Lat/Long" required />
              <button type="button" className="btn btn-secondary" onClick={handleGetLocation}>Pin</button>
            </div>
          </div>
        </div>

        <div className="form-group">
          <label>Description *</label>
          <textarea name="description" value={formData.description} onChange={handleChange} className="form-control" required></textarea>
        </div>
        
        <div className="form-group">
          <label>Photo/Video Upload * {isUploading && '(Uploading...)'}</label>
          <input type="file" className="form-control" multiple onChange={handleFileUpload} />
          {formData.attachments.length > 0 && (
            <ul style={{ marginTop: '0.5rem', fontSize: '0.875rem' }}>
              {formData.attachments.map((file, i) => <li key={i}>{file.name}</li>)}
            </ul>
          )}
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={isUploading}>Submit Ticket</button>
        </div>
      </form>
    </div>
  );
};

export default TicketForm;
