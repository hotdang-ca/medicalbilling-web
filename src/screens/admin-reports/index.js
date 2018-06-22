import React from 'react';
import { Button } from 'semantic-ui-react';

import { ApiController } from '../../utils/api';
import Utils from '../../utils';

export class AdminReportsScreen extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      reports: [],
    }
  }

  componentDidMount() {
    this._fetchReports();
  }

  _fetchReports = async () => {
    const { reports } = await ApiController.listReports(Utils.restoreJwtToken());
    this.setState({
      reports,
    });
  }

  _locationName = (locationId) => {
    const location = this.props.locations && this.props.locations.filter((location) => {
      return location.id === locationId
    });

    if (location && location.length === 1) {
      return location[0].name;
    } else {
      return null;
    }
  }

  _renderReportTable = (reports) => {
    if (reports.length === 0) {
      return <div />
    }

    return reports.map((report, idx) => {
      return (
        <div key={idx}>
          <strong>From:</strong> { report.from } |
          <strong>To:</strong> { report.to } |
          <strong>User: </strong> { report.user } |
          <strong>Location:</strong> { this._locationName(report.location) }
          <Button
            primary
          >
            View
          </Button>
        </div>
      );
    })
  }

  render() {
    const { reports } = this.state;

    return (
      <div>
        <h3>Admin REPORTZ</h3>
        { this._renderReportTable(reports) }
      </div>
    );
  }
}
