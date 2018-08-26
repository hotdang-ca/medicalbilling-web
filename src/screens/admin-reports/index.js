import React from 'react';
import { Button } from 'semantic-ui-react';
import  moment from 'moment';

import { ApiController } from '../../utils/api';
import Utils from '../../utils';
import { ReportDetails } from '../../components';

import './style.css';

const DATE_FORMAT = "MMM D";

const TASKS = {
  ViewClinicReports: 'select-clinic-reports',
  ViewDoctorReports: 'select-doctor-reports',
};

export class AdminReportsScreen extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      reports: [],
      viewingReport: undefined,
      currentTask: TASKS.ViewClinicReports,
    }
  }

  componentDidMount() {
    this._fetchClinicReports();
  }

  _fetchClinicReports = async () => {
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
      return <div>No Clinic Reports</div>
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
                  Clinic Report
                </Button>
              </div>
            </div>
          );
        })
      }
      </div>
    );
  }

  _renderDoctorReports = (reports) => {
    return <div>

    </div>
  }

  _renderReportSelector = () => {
    return (
      <div>
      <div>Select Report Type</div>
      <div>
        <Button primary onClick={() => this.setState({ viewingReport: false, currentTask: TASKS.ViewClinicReports })}>Clinic Reports</Button>
        <Button primary onClick={() => this.setState({ viewingReport: false, currentTask: TASKS.ViewDoctorReports })}>Doctor Earnings Reports</Button>
        <Button primary disabled={true} onClick={() => this.setState({ })}>Payroll Report</Button>
      </div>
      </div>
    )
  }

  render() {
    const { reports, viewingReport, currentTask } = this.state;
    const { locations } = this.props;
    if (viewingReport) {
      const location = locations.find((loc) => viewingReport.location === loc.id);

      return (
        <div>
          { this._renderReportSelector() }
          <ReportDetails
            from={viewingReport.from}
            to={viewingReport.to}
            report={viewingReport.report}
            reportId={viewingReport.id}
            copiedDoctorValues={viewingReport.copiedDoctorValues}
            location={location}
            onCloseClicked={() => this.setState({ viewingReport: undefined })}
          />
        </div>
      );
    } else {
      if (currentTask === TASKS.ViewClinicReports) {
        return (
          <div style={{ width: '100%' }}>
            <h3>Clinic Reports</h3>
            { this._renderReportSelector() }
            { this._renderReportTable(reports) }
          </div>
        );
      } else if (currentTask === TASKS.ViewDoctorReports) {
        return (
          <div style={{ width: '100%' }}>
            <h3>Doctor Reports</h3>
            { this._renderReportSelector() }
            { this._renderDoctorReports(reports) }
          </div>
        );
      }
    }
  }
}
