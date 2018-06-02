import React from 'react';
import './styles.css';
import { DateTime } from '../../components';

class DashboardScreenComponent extends React.Component {
  constructor(props) {
    super(props)
  }

  _renderDashboardTask = () => {
    console.log(this.props.match);
    const { match } = this.props;

    console.log('URL', match.pathname);
    if (!match || !match.pathname) {
      return null;
    }

    switch (match.pathname) {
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
        <div
          className="dashboard-links"
          key={option.path}
          role="button"
          onClick={() => {
            this.props.history.push(option.path);
          }}
          tabIndex={idx + 1}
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
          { this._renderDashboardTask() }
        </div>
      </div>
    );
  }
}

export const DashboardScreen = DashboardScreenComponent;
