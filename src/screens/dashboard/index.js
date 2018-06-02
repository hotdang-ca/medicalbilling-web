import React from 'react';
import { Link } from 'react-router-dom';

import './styles.css';
import { DateTime } from '../../components';


class DashboardScreenComponent extends React.Component {
  constructor(props) {
    super(props)
  }

  _renderDashboardTask = () => {
    console.log(this.props);
    const { location } = this.props;

    console.log('URL', location.pathname);
    if (!location || !location.pathname) {
      return null;
    }

    switch (location.pathname) {
      case '/dashboard':
        return (
          <div>
            <DateTime />
            <p className="dashboard-hint">Choose a task from the left</p>
          </div>
        );
      case '/dashboard/admin/tasks':
        return (
          <div>
            Admin Tasks
          </div>
        );

      case '/dashboard/admin/reports':
        return (
          <div>
            Admin Reports
          </div>
        );

      default:
        return (
          <div>
            What?!?
          </div>
        );
    }
  }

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
        path: '/logout',
      }
    ];

    return options.map((option, idx) => {
      return (
        <Link
          key={option.path}
          to={option.path}
        >
          <div
            className="dashboard-links"
            role="button"
            tabIndex={idx + 1}
          >
            { option.title }
          </div>
        </Link>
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
          { this._renderDashboardTask() }
        </div>
      </div>
    );
  }
}

export const DashboardScreen = DashboardScreenComponent;
