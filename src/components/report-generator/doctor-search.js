import React from 'react';
import './styles.css';

const DoctorSearch = ({ onSearchChange }) => (
  <div className="input-doctor-search-container">
    <input
      className="input-doctor-search"
      placeholder="Type doctor name to search"
      onChange={(e) => onSearchChange(e.target.value)}
    />
  </div>
);

export default DoctorSearch;
