import React from 'react';

const RentalReportModal = ({ reportData, onClose }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Rental Report</h2>
        <p><strong>Customer Name:</strong> {reportData.customerName}</p>
        <p><strong>Customer Email:</strong> {reportData.customerEmail}</p>
        <p><strong>Customer Phone:</strong> {reportData.customerPhone}</p>
        <p><strong>Vehicle:</strong> {reportData.vehicleName} ({reportData.vehicleBrand})</p>
        <p><strong>Rental Period:</strong> {reportData.startDate} - {reportData.endDate}</p>
        <p><strong>Daily Rate:</strong> ${reportData.dailyRate}</p>
        <p><strong>Total Rent:</strong> ${reportData.totalRent}</p>
        <p><strong>Created At:</strong> {reportData.createdAt}</p>
        <button onClick={onClose} className="close-button">Close</button>
      </div>
    </div>
  );
};

export default RentalReportModal;
