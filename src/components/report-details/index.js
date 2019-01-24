import React from 'react';

import moment from 'moment';
import { Accordion, Button } from 'semantic-ui-react';

import { ReportEdit } from '../';

import Utils from '../../utils';
import { ApiController } from '../../utils/api';

import './styles.css';

const DATE_FORMAT = "MMM D";

/**
 * It's like the report summary, but with fancy interactions
 */
export class ReportDetails extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      doctorReportLoading: false,
      payrollReportLoading: false,
      copiedDoctorValues: false,
      copiedPayrollValues: false,
      reportButtonString: (props.copiedDoctorValues || props.copiedPayrollValues) ? 'Already copied reports' : 'Copy to other reports',
      doctors: [],
      isEditing: false,
    };
  }

  componentWillMount() {
    this._fetchDoctors();
  }

  _handleNewDoctorReport = async () => {
    this.setState({
      doctorReportLoading: true,
    });

    const { from, to, report, location, onCloseClicked, reportId } = this.props;
    const { doctors } = this.state;

    let reportsGenerated = 0;

    Object.keys(report).forEach(async (doctorKey) => {
      const thisReport = report[doctorKey];
      let total = 0;
      let lineItems = [];
      const doctor = doctors.find((doc) => doc.id === doctorKey);

      Object.keys(thisReport).forEach((reportKey) => {
        if (thisReport[reportKey] !== '' && reportKey !== 'doctorName' && reportKey !== 'doctorId') {
          total += parseFloat(thisReport[reportKey]);
          lineItems.push({
            [reportKey]: thisReport[reportKey]
          });
        }
      });

      const newDoctorReport = {
        doctor: thisReport.doctorId,
        clinic: location.id,
        reportDate: to,
        reportFrom: from,
        lineItems,
        total,
        clinicAmount: total * (1 - (doctor.percentage / 100)),
        doctorAmount: total * (doctor.percentage / 100),
      };

      const token = Utils.restoreJwtToken();

      try {
        const result = await ApiController.postDoctorReport(token, newDoctorReport);
        reportsGenerated += 1;

        if (reportsGenerated === Object.keys(report).length) {
          const reportExportedResult = await ApiController.updateReport(reportId, Utils.restoreJwtToken(), { copiedDoctorValues: true, });

          this.setState({
            doctorReportLoading: false,
          });
        }
      } catch (e) {
        if (e.code === 403) {
          window.alert("You've been signed out due to inactivity.");
          this.props.history.push('/login');
        }
      }
    });
  }

  _fetchDoctors = async () => {
    try {
      const { doctors } = await ApiController.listDoctors(Utils.restoreJwtToken());
      this.setState({
        doctors,
      });
    } catch (e) {
      if (e.code === 403) {
        window.alert("You've been signed out due to inactivity.");
        this.props.history.push('/login');
      }
    }
  }

  _handleNewPayrollReport = async () => {
    this.setState({
      payrollReportLoading: true,
    });

    const { from, to, report, location, onCloseClicked, reportId } = this.props;
    const { doctors } = this.state;

    let reportsGenerated = 0;

    Object.keys(report).forEach(async (doctorKey) => {
      const thisReport = report[doctorKey];
      let total = 0;
      const doctor = doctors.find((doc) => doc.id === doctorKey);

      Object.keys(thisReport).forEach((reportKey) => {
        if (thisReport[reportKey] !== '' && reportKey !== 'doctorName' && reportKey !== 'doctorId') {
          total += parseFloat(thisReport[reportKey]);
        }
      });

      const newPayrollReport = {
        doctor: thisReport.doctorId,
        clinic: location.id,
        reportDate: to,
        reportFrom: from,
        doctorAmount: total * (doctor.percentage / 100),
      };

      const token = Utils.restoreJwtToken();

      try {
        const result = await ApiController.postPayrollReport(token, newPayrollReport);

        reportsGenerated += 1;
        if (reportsGenerated === Object.keys(report).length) {
          const reportExportedResult = await ApiController.updateReport(reportId, Utils.restoreJwtToken(), { copiedPayrollValues: true, });

          this.setState({
            payrollReportLoading: false,
          });
        }
      } catch (e) {
        if (e.code === 403) {
          window.alert("You've been signed out due to inactivity.");
          this.props.history.push('/login');
        }
      }
    });
  }

  _handleGenerateNewReports = async () => {
    await Promise.all([this._handleNewDoctorReport(), this._handleNewPayrollReport()]);

    this.props.onReportsGenerated();
    this.setState({
      reportButtonString: "Reports copied!",
      copiedDoctorValues: true,
      copiedPayrollValues: true,
    });
  }

  _renderEdit = () => {
    const { from, to, report, location, reportId, user } = this.props;

    return (
      <div className="summary-wrapper">
        <ReportEdit
          location={location}
          report={report}
          reportId={reportId}
          from={from}
          to={to}
          user={user}
          history={this.props.history}
          onBackClicked={() => this.setState({ isEditing: false })}
        />
      </div>
    )
  }

  render() {
    const { from, to, report, location, onCloseClicked } = this.props;
    let grandTotal = 0;

    if (this.state.isEditing) {
      return this._renderEdit();
    }

    return (
      <div className="summary-wrapper">
        <h3>
          <span>{ location.name }</span><br/>
          <span>{ moment.unix(from).format(DATE_FORMAT) }</span>
          <span> – </span>
          <span>{ moment.unix(to).format(DATE_FORMAT) }</span>
        </h3>

        <div>
          {
            Object.keys(report).map((reportKey) => {
              const doctorName = report[reportKey].doctorName;
              const doctorId = report[reportKey].doctorId;

              let doctorTotal = 0;

              Object.keys(report[reportKey]).forEach((itemKey) => {
                if (report[reportKey][itemKey] !== '' && itemKey !== 'doctorName' && itemKey !== 'doctorId') {
                  if (!isNaN(report[reportKey][itemKey])) {
                    doctorTotal += parseFloat(report[reportKey][itemKey]);
                  }
                }
              });
              grandTotal += doctorTotal;

              return (
                <Accordion
                  key={doctorName}
                  defaultActiveIndex={[0]}
                  exclusive={false}
                  className="doctor-detail-line"
                  fluid
                >
                  <Accordion.Title active>
                    <span>{ doctorName }</span>&nbsp;
                    <span className="doctor-summary-line-amount">
                      { doctorTotal.toLocaleString('en-US', { style: 'currency', currency: 'USD' }) }
                    </span>
                  </Accordion.Title>

                  <Accordion.Content active>
                    {
                      Object.keys(report[reportKey]).map((lineItem) => {
                        return (report[reportKey][lineItem] !== '' && lineItem !== 'doctorName' && lineItem !== 'doctorId') && (
                          <div key={`${doctorId}_${lineItem}`} style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
                            <span><strong>{lineItem}</strong>:&nbsp;</span>
                            <span>${ parseFloat(report[reportKey][lineItem]).toFixed(2) }</span>
                          </div>
                        )
                      })
                    }
                  </Accordion.Content>
                </Accordion>
              )
            })
          }
          <div className="doctor-summary-line total">
            <span><strong>TOTAL:</strong></span>
            <span className="doctor-summary-line-amount">
              {
                grandTotal.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
              }
            </span>
          </div>
          <div className="non-printable" style={{ marginTop: 32 }}>
            <p>
              <Button
                primary
                size="large"
                onClick={() => window.print()}
              >
                Print
              </Button>

              <Button
                primary
                size="large"
                disabled={(this.state.copiedDoctorValues && this.state.copiedPayrollValues) || this.props.copiedDoctorValues || this.props.copiedPayrollValues}
                onClick={() => this.setState({ isEditing: true })}
              >{ ((this.state.copiedDoctorValues && this.state.copiedPayrollValues) || this.props.copiedDoctorValues || this.props.copiedPayrollValues) ? 'Cannot edit' : 'Edit'}</Button>
            </p>
            <p>
              <Button
                primary
                disabled={(this.state.copiedDoctorValues && this.state.copiedPayrollValues) || this.props.copiedDoctorValues || this.props.copiedPayrollValues}
                loading={this.state.doctorReportLoading || this.state.payrollReportLoading}
                size="large"
                onClick={this._handleGenerateNewReports}
              >
                { this.state.reportButtonString }
              </Button>
            </p>
            <Button size="mini" onClick={onCloseClicked}>Close</Button>
          </div>
        </div>
      </div>
    );
  }
}
