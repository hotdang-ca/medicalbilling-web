import React from 'react';
import { Button } from 'semantic-ui-react';
import  moment from 'moment';

import { ApiController } from '../../utils/api';
import Utils from '../../utils';
import { ReportSummary, ReportDetails } from '../../components';

import './style.css';

const DATE_FORMAT = "MMM D";
export class AdminReportsScreen extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      reports: [],
      viewingReport: undefined,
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

  _updateViewingReport = (viewingReport) => {
    this.setState({
      viewingReport,
    });
  }

  _renderReportTable = (reports) => {
    if (reports.length === 0) {
      return <div />
    }

    return (
      <div className="report-items">
      {
        reports.map((report, idx) => {
          return (
            <div key={idx} className="report-item">
              <div>
                <strong>Date: </strong>
                { moment(report.from * 1000).format(DATE_FORMAT) }
                -
                { moment(report.to * 1000).format(DATE_FORMAT) }<br/>
                <strong>User: </strong> { report.user }<br/>
                <strong>Location:</strong> { this._locationName(report.location) }
              </div>
              <div>
                <Button
                  primary
                  onClick={() => this._updateViewingReport(report)}
                >
                  View
                </Button>
              </div>
            </div>
          );
        })
      }
      </div>
    );
  }

  render() {
    const { reports, viewingReport } = this.state;
    const { locations } = this.props;

    if (viewingReport) {
      const location = locations.find((loc) => viewingReport.location === loc.id);

      return (
        <ReportDetails
          from={viewingReport.from}
          to={viewingReport.to}
          report={viewingReport.report}
          location={location && location.name}
          onCloseClicked={() => this.setState({ viewingReport: undefined })}
        />
      );
    } else {
      return (
        <div style={{ width: '100%' }}>
          <h3>Admin REPORTZ</h3>
          { this._renderReportTable(reports) }
        </div>
      );
    }
  }
}
