import React from 'react';
import ReactDOMServer from 'react-dom/server';
import { Button, Dropdown, Loader, Input } from 'semantic-ui-react';
import moment from 'moment';

import { ApiController } from '../../utils/api';
import Utils from '../../utils';
import { ReportDetails } from '../../components';

import './style.css';

const DATE_FORMAT = "MMM D";

const TASKS = {
  ViewClinicReports: 'select-clinic-reports',
  ViewPayrollReports: 'select-payroll-reports',
  ViewDoctors: 'select-doctor',
  ViewDoctorReports: 'select-doctor-reports',
  ViewDoctorHistoricalReport: 'doctor-historical-report',
};

export class AdminReportsScreen extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      reports: [],
      isMailing: false,
      isCSVLoading: false,
      isPDFLoading: false,
      payrollReports: [],
      doctorReports: [],
      locations: [],
      doctors: [],
      currentDoctorName: undefined,
      viewingReport: undefined,
      currentTask: TASKS.ViewClinicReports,
    }
  }

  async componentDidMount() {
    await this._fetchLocations();
    await this._fetchDoctors();
    await this._fetchClinicReports();
    await this._fetchPayrollReports();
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
      const result = await ApiController.postPayrollReport(Utils.restoreJwtToken(), newPayrollReport);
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

  _fetchPayrollReports = async () => {
    try {
      const { payrollReports } = await ApiController.listPayrollReports(Utils.restoreJwtToken());
      this.setState({
        payrollReports,
      });
    } catch (e) {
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
    console.log('reports', reports);

    if (reports && reports.length === 0 || !reports) {
      return <div>Loading...</div>
    }

    return (
      <div className="report-items">
      {
        reports.sort((a, b) => a.to > b.to ? -1 : 1).map((report, idx) => {
          return (
            <div key={idx} className="report-item">
              <div>
                <strong>Date: </strong>
                { moment(report.from * 1000).format(DATE_FORMAT) }
                -
                { moment(report.to * 1000).format(DATE_FORMAT) }<br/>
                <strong>Created by: </strong> { report.user }<br/>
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

  _renderDoctorReportsTable = (doctorReports, locations) => {
    if (doctorReports.length === 0) {
      return <div>No Doctor Reports</div>
    }

    return (
      <div className="report-items">
      {
        doctorReports.length > 0 &&
          <p style={{ textAlign: 'center' }}>
            <Button
              onClick={() => {
                this.setState({
                  viewingReport: false,
                  currentTask: TASKS.ViewDoctors,
                });
              }}
            >Back</Button>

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
        doctorReports.sort((a,b) => a.reportDate < b.reportDate ? 1 : -1).map((doctorReport, idx) => {
          return (
            <div key={idx} className="report-item">
              <div>
                <strong>Doctor: </strong>
                {this.state.currentDoctorName}<br/>
                <strong>Report Date:</strong>
                {
                  doctorReport.reportFrom &&
                    moment(doctorReport.reportFrom * 1000).format(DATE_FORMAT)
                } - &nbsp;
                { moment(doctorReport.reportDate * 1000).format(DATE_FORMAT) }<br/>
                <strong>Clinic:</strong>
                {
                  locations &&
                  locations.length > 0
                  && locations.find((clinic) => clinic.id === doctorReport.clinic).name
                }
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
    let ekgTotal = 0;
    let privatePay = 0;
    let invoice = 0;
    let imeTotal = 0;
debugger;
    if (report && report.lineItems) {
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
          case 'ekg':
            ekgTotal += parseFloat(item[itemKey]);
            mhscTotal -= parseFloat(item[itemKey]);
            break;
          case 'imecash':
          case 'imecard':
            imeTotal += parseFloat(item[itemKey]);
            break;
          case 'invoice':
            invoice += parseFloat(item[itemKey]);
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
    } else {
      alert("There is a problem with this report.");
      return <div></div>
    }

    const locationName = this._locationName(report.clinic);
    // console.log('report', report);
    return (
      <div>
        <p>
          {
            report.reportFrom &&
              <span>
                <strong>Period From: </strong>
                { moment(report.reportFrom * 1000).format(DATE_FORMAT) }
                <br/>
              </span>
          }
          <strong>Period Ending: </strong>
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

          {
            ekgTotal > 0 &&
            <div className="line-item">
              <div className="line-item-caption">EKG:</div>
              <div className="line-item-content">$ { ekgTotal.toFixed(2) }</div>
            </div>
          }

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

          {
            imeTotal > 0 &&
            <div className="line-item">
              <div className="line-item-caption">IME:</div>
              <div className="line-item-content">$ { imeTotal.toFixed(2) }</div>
            </div>
          }

          <div className="line-item">
            <div className="line-item-caption">Physician Amount</div>
            <div className="line-item-content">$ { report.doctorAmount.toFixed(2) }</div>
          </div>

          <div className="line-item">
            <div className="line-item-caption">Clinic Amount</div>
            <div className="line-item-content">$ { report.clinicAmount.toFixed(2) }</div>
          </div>
        </div>

        {
          this.state.currentTask !== TASKS.ViewDoctorHistoricalReport &&

          <Button
            onClick={() => this.setState({
              currentTask: TASKS.ViewDoctorReports,
              viewingReport: false,
            })}
          >Back</Button>
        }
      </div>
    );
  }

  _renderPeriodEndingPicker = (reports) => {
    if (!this.state.selectedLocation) {
      return null;
    }

    let uniqueDates = [];
    const filteredReports = this.state.selectedLocation === 'all'
      ? reports
      : reports.filter((report) => {
          return report.clinic === this.state.selectedLocation;
        });

    filteredReports.forEach((report) => {
      const { reportDate } = report;
      if (!uniqueDates.includes(reportDate)) {
        uniqueDates.push(reportDate);
      };
    });

    const options = uniqueDates
      .map((date) => {
        return {
          text: moment(date * 1000).format(DATE_FORMAT),
          value: date,
        }
      }).sort((a, b) => a.value > b.value ? -1 : 1);

    const values = [
      { text: ' --select a period ending date-- ', value: '' },
      ...options,
    ];

    return (
      <Dropdown
        selection
        options={values}
        defaultValue={values[0] && values[0].value}
        onChange={(e, { value }) => this.setState({ selectedPeriodEnding: value })}
      />
    );
  }

  _renderLocationPicker = (locations) => {
    const options = locations.map((location) => {
      const locationObject = this.props.locations && this.props.locations.find((loc) => {
        return loc.id === location.id;
      });

      if (locationObject) {
        const locationValue = { text: locationObject.name, value: locationObject.id };
        return locationValue;
      } else {
        return { text: '', value: '' };
      }
    });


    const values = [
      { text: ' -- select a location -- ', value: '' },
      { text: 'All Locations', value: 'all' },
      ...options,
    ];


    return (
      <Dropdown
        selection
        options={values}
        defaultValue={values[0] && values[0].value}
        onChange={(e, { value }) => this.setState({ selectedLocation: value, selectedPeriodEnding: undefined })}
      />
    );
  }

  _renderPayrollReport = (clinicId, periodEnding) => {
    if (!clinicId || !periodEnding) {
      return null;
    }

    const reports = clinicId === 'all'
      ? this.state.payrollReports
        .filter((report) => report.reportDate === periodEnding)
      : this.state.payrollReports
        .filter((report) => report.clinic === clinicId)
        .filter((report) => report.reportDate === periodEnding);

    const uniqueDoctors = [];
    const uniqueClinics = [];
    const { locations } = this.props;

    let reportTotal = 0;
    let reportCollectionJsx;

    if (clinicId !== 'all') {
      reportCollectionJsx = reports.map((report) => (
        <div
          key={report.id}
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            border: '1px solid #afafaf',
          }}
        >
          <div>
            {
              this.state.doctors.find((doctor) => doctor.id === report.doctor).firstName || ''
            }
            &nbsp;
            {
              this.state.doctors.find((doctor) => doctor.id === report.doctor).lastName || ''
            }
          </div>
          {
            clinicId === 'all' && // it's an all locations report, so we need the clinic here
              <div>
                { this._locationName(report.clinic) }
              </div>
          }
          <div>
            ${report.doctorAmount.toFixed(2)}
          </div>
        </div>
      ));
    } else {
      reports.forEach((report) => {
        if (!uniqueDoctors.includes(report.doctor)) {
          uniqueDoctors.push(report.doctor);
        }

        if (!uniqueClinics.includes(report.clinic)) {
          uniqueClinics.push(report.clinic);
        }
      });

      const newReport = {};

      uniqueDoctors.forEach((doctor) => {
        let doctorTotal = 0;

        newReport[doctor] = {
          grandTotal: 0,
        };

        uniqueClinics.forEach((clinic) => {
          // not the best O, but ... meh
          reports.forEach((report) => {
            if (report.clinic === clinic && report.doctor === doctor) {
              const reportObject = {
                amount: report.doctorAmount,
              };
              // debugger;
              newReport[doctor][clinic] = reportObject;
              doctorTotal += report.doctorAmount;
            }
          });

          if (
            newReport[doctor]
            && newReport[doctor][clinic]
          ) {
            newReport[doctor].grandTotal = doctorTotal;
          }
        });
      });

      reportCollectionJsx = Object.keys(newReport).map((key) => {
        const doctor = newReport[key];
        reportTotal += doctor.grandTotal;

        const innerJsx = uniqueClinics.map((clinic) => {
            return (
              <td key={`${key}_${clinic}`}>
                $
                {
                  doctor[clinic]
                    ? doctor[clinic].amount.toFixed(2)
                    : '-'
                }
              </td>
            );
        });

        if (doctor.grandTotal > 0) {
          return (
            <tr
              key={`key`}
            >
              <td>
                { this.state.doctors.find((doc) => doc.id === key).firstName }
                &nbsp;{ this.state.doctors.find((doc) => doc.id === key).lastName }
              </td>
  
              {innerJsx}
  
              <td key={`${key}_total`}>
                <strong>${ doctor.grandTotal.toFixed(2) }</strong>
              </td>
            </tr>
          )
        }
      });
    }

    const location = this.props.locations.find((loc) => loc.id === clinicId);

    return (
      <div>
        <h4>Report at {location ? location.name : 'All Locations'} ending {moment(periodEnding * 1000).format(DATE_FORMAT)}:</h4>

        {
          clinicId === 'all'
          ?
            <table>
              <tr>
                <td>Name</td>
                {
                  uniqueClinics.map((clinicId) => {
                    return (
                      <td
                        key={clinicId}
                      >
                        { locations.find((loc) => loc.id === clinicId).name }
                      </td>
                    )
                  })
                }
                <td>TOTAL</td>
              </tr>
              {reportCollectionJsx}
              <tr>
                <td><strong>TOTAL</strong></td>
                {
                  uniqueClinics.map((clinicId) => {
                    return (<td>&nbsp;</td>);
                  })
                }
                <td><strong>${reportTotal.toFixed(2)}</strong></td>
              </tr>
            </table>
          : <div>{reportCollectionJsx}</div>
        }
      </div>
    );
  }

  _renderPayrollReportCsv = (clinicId, periodEnding) => {

    if (!clinicId || !periodEnding) {
      return null;
    }

    const reports = this.state.payrollReports.filter((report) => report.reportDate === periodEnding)

    const uniqueDoctors = [];
    const uniqueClinics = [];
    const { locations } = this.props;

    let reportTotal = 0;

    reports.forEach((report) => {
      if (!uniqueDoctors.includes(report.doctor)) {
        uniqueDoctors.push(report.doctor);
      }

      if (!uniqueClinics.includes(report.clinic)) {
        uniqueClinics.push(report.clinic);
      }
    });

    const newReport = {};

    uniqueDoctors.forEach((doctor) => {
      let doctorTotal = 0;

      newReport[doctor] = {
        grandTotal: 0,
      };

      uniqueClinics.forEach((clinic) => {
        // not the best O, but ... meh
        reports.forEach((report) => {
          if (report.clinic === clinic && report.doctor === doctor) {
            const reportObject = {
              amount: report.doctorAmount,
            };
            newReport[doctor][clinic] = reportObject;
            doctorTotal += report.doctorAmount;
          }
        });

        if (
          newReport[doctor]
          && newReport[doctor][clinic]
        ) {
          newReport[doctor].grandTotal = doctorTotal;
        }
      });
    });

    let reportCollectionCsv = '';

    Object.keys(newReport).forEach((key) => {
      const doctor = newReport[key];
      reportTotal += doctor.grandTotal;

      // ends in comma, don't forget!
      let csvTotalRow = '';
      if (doctor.grandTotal > 0) {
        uniqueClinics.forEach((clinic) => {
          csvTotalRow += `${doctor[clinic] ? doctor[clinic].amount.toFixed(2) : '-'},`;
        });

        reportCollectionCsv += `${this.state.doctors.find((doc) => doc.id === key).firstName} ${this.state.doctors.find((doc) => doc.id === key).lastName},${csvTotalRow}$${ doctor.grandTotal.toFixed(2) }\n`;
      }
    });

    const location = this.props.locations.find((loc) => loc.id === clinicId);

    const headerRow = `Name,${
      uniqueClinics.map((clinicId) => locations.find((loc) => loc.id === clinicId).name)},TOTAL\n`;

    let innerSpacing = '';
    uniqueClinics.forEach((clinicId) => {
      if (clinicId) {
        innerSpacing += ',';
      }
    });

    const footerRow = `GRAND TOTAL,${innerSpacing}${reportTotal.toFixed(2)}\n`;

    return `${headerRow}${reportCollectionCsv}${footerRow}`;
  }

  _downloadCsv = (csvString) => {
    const filename = 'payroll-report.csv';

    const blob = new Blob([csvString], {
      type: "text/csv;charset=utf-8;"
    });
    if(window.navigator.msSaveOrOpenBlob) {
      window.navigator.msSaveBlob(blob, filename);
    } else{
      var elem = window.document.createElement('a');
      elem.href = window.URL.createObjectURL(blob);
      elem.download = filename;
      document.body.appendChild(elem);
      elem.click();
      document.body.removeChild(elem);
    }
  }

  _renderPayrollReportSelector = (reports) => {
    const reportJsx = this._renderPayrollReport(this.state.selectedLocation, this.state.selectedPeriodEnding);

    return (
      <div>
        <h4>First, select clinic</h4>
          { this._renderLocationPicker(this.props.locations) }
        <h4>Then, select period ending date</h4>
          { this._renderPeriodEndingPicker(this.state.payrollReports)}

        { this.state.selectedPeriodEnding &&
        <div>
          <div
            style={{ margin: '8px 0', padding: 16, backgroundColor: '#efefef', border: '1px solid #0a0a0a' }}
          >
            { reportJsx }
          </div>

          <Button
              primary
              loading={this.state.isMailing}
              onClick={async () => {
                this.setState({ isMailing: true });

                const reportJsxAsCsv = this._renderPayrollReportCsv(
                  this.state.selectedLocation,
                  this.state.selectedPeriodEnding,
                );

                const response = await ApiController
                  .email({
                    to: 'james@hotdang.ca,ruheen.aziz@gmail.com',
                    from: 'james@hotdang.ca',
                    subject: 'Clinic Payroll Report',
                    htmlContent: ReactDOMServer.renderToStaticMarkup(reportJsx),
                    attachments: [
                      {
                        filename: 'report.csv',
                        content: reportJsxAsCsv,
                      },
                    ],
                  }, Utils.restoreJwtToken());

                this.setState({ isMailing: false });
              }}
            >
              Email with CSV
            </Button>&nbsp;
          { this.state.selectedLocation &&
            <Button
              primary
              loading={this.state.isPDFLoading}
              onClick={async () => {
                this.setState({ isPDFLoading: true });

                const reportJsxAsCsv = this._renderPayrollReportCsv(
                  this.state.selectedLocation,
                  this.state.selectedPeriodEnding,
                );

                const response = await ApiController
                  .email({
                    to: 'james@hotdang.ca,ruheen.aziz@gmail.com',
                    from: 'james@hotdang.ca',
                    subject: 'Clinic Payroll Report',
                    htmlContent: ReactDOMServer.renderToStaticMarkup(reportJsx),
                    pdf: true,
                  }, Utils.restoreJwtToken());

                this.setState({ isPDFLoading: false });
              }}
            >
              Email with PDF
            </Button>
          }
          &nbsp;
          { this.state.selectedLocation &&
            <Button
              primary
              loading={this.state.isCSVLoading}
              onClick={async () => {
                this.setState({ isCSVLoading: true });

                const reportJsxAsCsv = this._renderPayrollReportCsv(
                  this.state.selectedLocation,
                  this.state.selectedPeriodEnding,
                );
                this._downloadCsv(reportJsxAsCsv);
                this.setState({ isCSVLoading: false });
              }}
            >
              Download as Excel
            </Button>
          }
          </div>
        }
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
        <Button basic onClick={() => this.setState({ viewingReport: false, currentTask: TASKS.ViewClinicReports })}>Clinic Reports</Button>

        <Button basic onClick={() => this.setState({ viewingReport: false, currentTask: TASKS.ViewDoctors })}>Doctor Earnings Reports</Button>

        <Button basic onClick={() => this.setState({ viewingReport: false, currentTask: TASKS.ViewPayrollReports })}>Payroll Report</Button>
      </div>
      </div>
    )
  }

  _handleReportDetailsCloseClicked = async () => {
    this.setState({
      viewingReport: undefined,
      isLoading: true,
    });

    await this._fetchLocations();
    await this._fetchDoctors();
    await this._fetchClinicReports();
    await this._fetchPayrollReports();

    this.setState({
      isLoading: false,
    });
  }

  render() {
    const { filteredReports, reports, filteredDoctors, doctors, currentDoctor, viewingReport, currentTask, doctorReports, payrollReports, isLoading } = this.state;
    const { locations } = this.props;
    if (viewingReport && currentTask === TASKS.ViewClinicReports) {
      const location = locations.find((loc) => viewingReport.location === loc.id);

      return (
        <div style={{width: '100%'}}>
          { this._renderReportSelector() }
          <ReportDetails
            from={viewingReport.from}
            history={this.props.history}
            to={viewingReport.to}
            report={viewingReport.report}
            reportId={viewingReport.id}
            copiedDoctorValues={viewingReport.copiedDoctorValues}
            copiedPayrollValues={viewingReport.copiedPayrollValues}
            doctorReportIds={viewingReport.doctorReportIdsGenerated}
            clinicReportIds={viewingReport.clinicReportIdsGenerated}
            location={location}
            onCloseClicked={this._handleReportDetailsCloseClicked}
            onReportsGenerated={async () => {
              await this._fetchClinicReports();
              await this._fetchPayrollReports();
            }}
          />
        </div>
      );
    } else if (viewingReport && currentTask === TASKS.ViewDoctorReports) {
      return <div style={{width: '100%'}}>{ this._renderDoctorReport( viewingReport ) }</div>;
    } else {
      if (isLoading) {
        return (
          <div style={{ width: '100%' }}>
            <Loader
              active
              inverted
              indeterminate
              size="massive"
            >Loading</Loader>
          </div>
        );
      } else if (currentTask === TASKS.ViewClinicReports) {
        return (
          <div style={{ width: '100%' }}>
            <h3>Clinic Reports</h3>
            { this._renderReportSelector() }

            <Input
              icon='search' 
              placeholder="Filter..."
              onChange={(e, v) => {
                const matchingClinicIds = locations.map((location) => {
                  if (location.name.toLowerCase().includes(v.value.toLowerCase())) {
                    return location.id;
                  }
                });

                this.setState({
                  filteredReports: v.value === ''
                    ? null
                    : reports.filter((report) => report.user.toLowerCase().includes(v.value.toLowerCase()) || matchingClinicIds.indexOf(report.location) > -1)
                })
              }}
            />

            { this._renderClinicReportsTable(filteredReports || reports) }
          </div>
        );
      } else if (currentTask === TASKS.ViewDoctors) {
        return (
          <div style={{ width: '100%' }}>
            <h3>Doctor Reports</h3>
            { this._renderReportSelector() }
            
            <Input
              icon='search' 
              placeholder="Filter..."
              onChange={(e, v) => {
                console.log(v);

                this.setState({
                  filteredDoctors: v.value === '' ? null : doctors.filter((doc) => doc.firstName.toLowerCase().includes(v.value.toLowerCase()) || doc.lastName.toLowerCase().includes(v.value.toLowerCase()))
                })
              }}
            />

            { this._renderDoctorsTable(filteredDoctors || doctors) }
          </div>
        );
      } else if (currentTask === TASKS.ViewDoctorReports) {
        return (
          <div style={{ width: '100%'}}>
            <h3>Doctor Reports</h3>
            { this._renderReportSelector() }
            { this._renderDoctorReportsTable(doctorReports, locations) }
          </div>
        )
      } else if (currentTask === TASKS.ViewDoctorHistoricalReport) {
        return (
          <div style={{width: '100%'}}>
            <h3>Historical Report</h3>
            <Button
              onClick={() => this.setState({
                currentTask: TASKS.ViewDoctorReports,
                viewingReport: false,
              })}
            >Back</Button>

            { this._renderReportSelector() }
            { this._renderDoctorHistoricalReport(viewingReport) }
          </div>
        )
      } else if (currentTask === TASKS.ViewPayrollReports) {
        return (
          <div style={{ width: '100%' }}>
            <h3>Payroll Reports</h3>
            { this._renderReportSelector() }
            { this._renderPayrollReportSelector(payrollReports) }
          </div>
        )
      }
    }
  }
}
