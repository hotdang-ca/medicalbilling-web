import React from 'react';
import { Button } from 'semantic-ui-react';
import moment from 'moment';

import { ApiController } from '../../utils/api';
import Utils from '../../utils';
import { ReportDetails } from '../../components';

import './style.css';

const DATE_FORMAT = "MMM D";

const TASKS = {
  ViewClinicReports: 'select-clinic-reports',
  ViewDoctors: 'select-doctor',
  ViewDoctorReports: 'select-doctor-reports',
  ViewDoctorHistoricalReport: 'doctor-historical-report',
};

export class AdminReportsScreen extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      reports: [],
      currentDoctorName: undefined,
      viewingReport: undefined,
      currentTask: TASKS.ViewClinicReports,
    }
  }

  componentDidMount() {
    this._fetchClinicReports();
    this._fetchDoctors();
    this._fetchLocations();
  }

  _handlePayrollReport = async (doctorId, locationId, payableDate, payableAmount) => {
    console.log('Doctor:', doctorId);
    console.log('Location: ', locationId);
    console.log('Payroll Date: ', payableDate);
    console.log('Amount: ', payableAmount);

    const newPayrollReport = {
      doctor: doctorId,
      clinic: locationId,
      reportDate: payableDate,
      doctorAmount: payableAmount,
    };

    try {
      const result = await ApiController.postLocationReport(Utils.restoreJwtToken(), newPayrollReport);
      console.log('result', result);
    } catch (e) {
      // maybe clear some settings, too...
      if (e.code === 403) {
        window.alert("You've been signed out due to inactivity.");
        this.props.history.push('/login');
      }
    }

  }

  _fetchLocations = async () => {
    try {
      const { locations } = await ApiController.listLocations(Utils.restoreJwtToken());
      this.setState({
        locations,
      });
    } catch (e) {
      // maybe clear some settings, too...
      if (e.code === 403) {
        window.alert("You've been signed out due to inactivity.");
        this.props.history.push('/login');
      }
    }
  }

  _fetchClinicReports = async () => {
    try {
      const { reports } = await ApiController.listReports(Utils.restoreJwtToken());
      this.setState({
        reports,
      });
    } catch (e) {
      // maybe clear some settings, too...
      if (e.code === 403) {
        window.alert("You've been signed out due to inactivity.");
        this.props.history.push('/login');
      }
    }
  }

  _fetchDoctors = async () => {
    try {
      const { doctors } = await ApiController.listDoctors(Utils.restoreJwtToken());
      this.setState({
        doctors,
      });
    } catch (e) {
      // maybe clear some settings, too...
      if (e.code === 403) {
        window.alert("You've been signed out due to inactivity.");
        this.props.history.push('/login');
      }
    }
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

  _renderClinicReportsTable = (reports) => {
    if (reports && reports.length === 0 || !reports) {
      return <div>No Clinic Reports</div>
    }

    return (
      <div className="report-items">
      {
        reports.sort((a,b) => a.from > b.from).map((report, idx) => {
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

  _renderDoctorReportsTable = (doctorReports) => {
    if (doctorReports.length === 0) {
      return <div>No Doctor Reports</div>
    }

    return (
      <div className="report-items">
      {
        doctorReports.length > 0 &&
          <p style={{ textAlign: 'center' }}>
            <Button
              primary
              onClick={() => {
                this.setState({
                  viewingReport: doctorReports, // yes, ALL of them
                  currentTask: TASKS.ViewDoctorHistoricalReport,
                });
              }}
            >
              View Historical Report
            </Button>
          </p>
      }

      {
        doctorReports.sort((a,b) => a.reportDate > b.reportDate).map((doctorReport, idx) => {
          return (
            <div key={idx} className="report-item">
              <div>
                <strong>Doctor: </strong>
                {this.state.currentDoctorName}<br/>
                <strong>Report Date:</strong>
                { moment(doctorReport.reportDate * 1000).format(DATE_FORMAT) }
                <br/>
              </div>
              <div>
                <Button
                  primary
                  onClick={async () => this.setState({
                    viewingReport: doctorReport,
                  })}
                >
                  View Report
                </Button>
              </div>
            </div>
          );
        })
      }
      </div>
    );
  }

  _renderDoctorsTable = (doctors) => {
    if (doctors.length === 0) {
      return <div>No Doctor Reports</div>
    }

    return (
      <div className="report-items">
      {
        doctors.map((doctor, idx) => {
          const doctorName = `${ doctor.firstName } ${ doctor.lastName }`;

          return (
            <div key={idx} className="report-item">
              <div>
                <strong>Doctor: </strong>
                { doctorName }
              </div>
              <div>
                <Button
                  primary
                  onClick={async () => {
                    try {
                      const { doctorReports } = await ApiController.listDoctorReports(doctor.id, Utils.restoreJwtToken());

                      this.setState({
                        currentDoctorName: doctorName,
                        doctorReports,
                        currentTask: TASKS.ViewDoctorReports,
                      });
                    } catch (e) {
                      // maybe clear some settings, too...
                      if (e.code === 403) {
                        window.alert("You've been signed out due to inactivity.");
                        this.props.history.push('/login');
                      }
                    }
                  }}
                >
                  View Doctor Reports
                </Button>
              </div>
            </div>
          );
        })
      }
      </div>
    );
  }

  _renderReportRow = (report) => {
    let wcbTotal = 0;
    let mhscTotal = 0;
    let privatePay = 0;
    let invoice = 0;

    report.lineItems.forEach((item, idx) => {
      const itemKey = Object.keys(item)[0];
      switch (itemKey) {
        case 'wcbCheque':
        case 'wcbDirect':
          wcbTotal += parseFloat(item[itemKey]);
          break;
        case 'mhscDirect':
          mhscTotal += parseFloat(item[itemKey]);
          break;
        case 'cash':
        case 'card':
        case 'cheque':
        case 'other':
        case 'misc':
          privatePay += parseFloat(item[itemKey]);
          break;
      }
    });

    const locationName = this._locationName(report.clinic);
    // console.log('report', report);
    return (
      <div>
        <p>
          <strong>Date of Payment:</strong>
          { moment(report.reportDate * 1000).format(DATE_FORMAT) }
        </p>
        <p>
          <strong>Location:</strong>
          {
            locationName
          }
        </p>
        <div className="line-items">
          <div className="line-item">
            <div className="line-item-caption">MHSC:</div>
            <div className="line-item-content">$ { mhscTotal.toFixed(2) }</div>
          </div>

          <div className="line-item">
            <div className="line-item-caption">WCB:</div>
            <div className="line-item-content">$ { wcbTotal.toFixed(2) }</div>
          </div>

          <div className="line-item">
            <div className="line-item-caption">Private Pay:</div>
            <div className="line-item-content">$ { privatePay.toFixed(2) }</div>
          </div>

          <div className="line-item">
            <div className="line-item-caption">Invoice:</div>
            <div className="line-item-content">$ { invoice.toFixed(2) }</div>
          </div>

          <div className="line-item">
            <div className="line-item-caption">TOTAL:</div>
            <div className="line-item-content">$ { report.total.toFixed(2) }</div>
          </div>

          <div className="line-item">
            <div className="line-item-caption">Clinic Amount</div>
            <div className="line-item-content">$ { report.clinicAmount.toFixed(2) }</div>
          </div>

          <div className="line-item">
            <div className="line-item-caption">Physician Amount</div>
            <div className="line-item-content">$ { report.doctorAmount.toFixed(2) }</div>
          </div>
        </div>

        <Button
          onClick={() => this._handlePayrollReport(report.doctor, report.clinic, report.reportDate, report.doctorAmount)}
          primary
        >
          Copy to Payroll Report
        </Button>
      </div>
    );
  }

  _renderDoctorReport = (report) => {
    return (
      <div>
        <h3>{ this.state.currentDoctorName }</h3>
        { this._renderReportRow(report) }
      </div>
    )
  };

  _renderDoctorHistoricalReport = (report) => {
    console.log(report);
    // maybe also sort by date

    return (
      <div className="doctor-historical-report-entries doctor-card-wrapper">
        {
          report.sort((a, b) => {
            return a.reportDate < b.reportDate;
          }).map((thisReport) => {
            return this._renderReportRow(thisReport);
          })
        }
      </div>
    )
    // just like renderDoctorReport, but for many rows
  }

  _renderReportSelector = () => {
    return (
      <div>
      <div>Select Report Type</div>
      <div>
        <Button primary onClick={() => this.setState({ viewingReport: false, currentTask: TASKS.ViewClinicReports })}>Clinic Reports</Button>

        <Button primary onClick={() => this.setState({ viewingReport: false, currentTask: TASKS.ViewDoctors })}>Doctor Earnings Reports</Button>

        <Button primary disabled={true} onClick={() => this.setState({ })}>Payroll Report</Button>
      </div>
      </div>
    )
  }

  render() {
    const { reports, doctors, currentDoctor, viewingReport, currentTask, doctorReports } = this.state;
    const { locations } = this.props;
    if (viewingReport && currentTask === TASKS.ViewClinicReports) {
      const location = locations.find((loc) => viewingReport.location === loc.id);

      return (
        <div style={{width: '100%'}}>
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
    } else if (viewingReport && currentTask === TASKS.ViewDoctorReports) {
      return <div style={{width: '100%'}}>{ this._renderDoctorReport( viewingReport ) }</div>;
    } else {
      if (currentTask === TASKS.ViewClinicReports) {
        return (
          <div style={{ width: '100%' }}>
            <h3>Clinic Reports</h3>
            { this._renderReportSelector() }
            { this._renderClinicReportsTable(reports) }
          </div>
        );
      } else if (currentTask === TASKS.ViewDoctors) {
        return (
          <div style={{ width: '100%' }}>
            <h3>Doctor Reports</h3>
            { this._renderReportSelector() }
            { this._renderDoctorsTable(doctors) }
          </div>
        );
      } else if (currentTask === TASKS.ViewDoctorReports) {
        return (
          <div style={{ width: '100%'}}>
            <h3>Doctor Reports</h3>
            { this._renderReportSelector() }
            { this._renderDoctorReportsTable(doctorReports) }
          </div>
        )
      } else if (currentTask === TASKS.ViewDoctorHistoricalReport) {
        return (
          <div style={{width: '100%'}}>
            <h3>Historical Report</h3>
            { this._renderReportSelector() }
            { this._renderDoctorHistoricalReport(viewingReport) }
          </div>
        )
      }
    }
  }
}
