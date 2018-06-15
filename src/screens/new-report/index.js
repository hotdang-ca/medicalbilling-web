import React from 'react';

import { ReportGenerator } from '../../components';

import './styles.css';

export class NewReportScreen extends React.Component {
  render() {
    return (
      <div
        className="content-wrapper"
      >
        <div className="content-header">
          <h3>New report</h3>
          <h4>{this.props.user.location}</h4>
        </div>

        <ReportGenerator
          location={this.props.user.location}
          onChange={(report) => {
            this.setState({
              report,
            });
          }}
        />
      </div>
    );
  }
}
