import React from 'react';
import './styles.css';
import { DateTime } from '../../components';

class DashboardScreenComponent extends React.Component {
  _renderSidebarOptions = () => {

    const options = [
      {
        title: 'Generate New Clinic Report',
        path: '/dashboard/new-report',
      },
      {
        title: 'View Historical Reports',
        path: '/dashboard/reports',
      },
      {
        title: 'View Administrative Reports',
        path: '/dashboard/admin/reports',
      },
      {
        title: 'Sign Out',
        path: '/signout',
      }
    ];

    return options.map((option) => {
      return (
        <div
          className="dashboard-links"
          key={option.path}
        >
          { option.title }
        </div>
      )
    });
  }

  render() {
    return (
      <div className="dashboard-container">
        <div className="dashboard-sidebar">
        { this._renderSidebarOptions() }
        </div>

        <div className="dashboard-content">
          <DateTime />
          <p>Choose a task from the left</p>
        </div>
      </div>
    );
  }
}

export const DashboardScreen = DashboardScreenComponent;
