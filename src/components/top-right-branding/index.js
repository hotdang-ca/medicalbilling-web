import React from 'react';
import './styles.css';

export const TopRightBranding = ({ primaryText, secondaryText }) => (
  <div className="branding-container">
    <h1>{primaryText}</h1>
    <h2>{secondaryText}</h2>
  </div>
);
