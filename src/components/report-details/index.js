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
      isReportButtonDisabled: false,
      isUndoReportDisabled: false,
    };
  }

  componentWillMount() {
    this._fetchDoctors();

    let buttonString;
    let isReportButtonDisabled = false;

    const { props } = this;

    if (props.copiedDoctorValues && props.copiedPayrollValues) {
      buttonString = 'Undo Reports';
      isReportButtonDisabled = false;
    } else if (!props.copiedDoctorValues && !props.copiedPayrollValues) {
      buttonString = 'Copy to other reports';
      isReportButtonDisabled = false;
    } else if (props.copiedDoctorValues && !props.copiedPayrollValues) {
      buttonString = 'Copy to Payroll Report';
      isReportButtonDisabled = false;
    } else if (!props.copiedDoctorValues && props.copiedPayrollValues) {
      buttonString = 'Copy to Doctor Report';
      isReportButtonDisabled = false;
    }

    this.setState({
      reportButtonString: buttonString,
      isReportButtonDisabled,
    });
  }

  _handleNewDoctorReport = async () => {
    this.setState({
      doctorReportLoading: true,
    });

    const { from, to, report, location, onCloseClicked, reportId } = this.props;
    const { doctors } = this.state;

    let reportsGenerated = 0;
    const reportIdsGenerated = [];

    Object.keys(report).forEach(async (doctorKey) => {
      const thisReport = report[doctorKey];
      let total = 0;
      let lineItems = [];
      const doctor = doctors.find((doc) => doc.id === doctorKey);

      Object.keys(thisReport).forEach((reportKey) => {
        if (thisReport[reportKey] !== '' && reportKey !== 'doctorName' && reportKey !== 'doctorId') {
          if (reportKey === 'ekg') {
            total -= parseFloat(thisReport[reportKey]);
          } else {
            total += parseFloat(thisReport[reportKey]);
          }

          lineItems.push({
            [reportKey]: thisReport[reportKey]
          });
        }
      });

      let clinicAmount = 0;
      let doctorAmount = 0;

      let imeCash = 0;
      let imeCard = 0;
      
      lineItems.forEach((lineItem) => {
        if (lineItem['imecash']) {
          imeCash = parseFloat(lineItem['imecash']);
          total -= imeCash;
          
          clinicAmount += imeCash * 0.40;
          doctorAmount += imeCash * 0.60;
        }

        if (lineItem['imecard']) {
          imeCard = parseFloat(lineItem['imecard']);
          total -= imeCard;
          
          clinicAmount += imeCard * 0.40;
          doctorAmount += imeCard * 0.60;
        }
      });

      clinicAmount += total * (1 - (doctor.percentage / 100));
      doctorAmount += total * (doctor.percentage / 100);

      const newDoctorReport = {
        doctor: thisReport.doctorId,
        clinic: location.id,
        reportDate: to,
        reportFrom: from,
        lineItems,
        total,
        clinicAmount,
        doctorAmount,
      };
      const token = Utils.restoreJwtToken();

      try {
        const result = await ApiController.postDoctorReport(token, newDoctorReport);
        reportsGenerated += 1;
        reportIdsGenerated.push(result.doctorReportId);

        if (reportsGenerated === Object.keys(report).length) {
          const reportExportedResult =
            await ApiController.updateReport(
              reportId,
              Utils.restoreJwtToken(),
              {
                copiedDoctorValues: true,
                doctorReportIdsGenerated: reportIdsGenerated,
              }
          );

          this.setState({
            doctorReportLoading: false,
            reportButtonString: 'Copied report!',
            isReportButtonDisabled: true,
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
    let reportsSkipped = 0;
    const reportIdsGenerated = [];

    Object.keys(report).forEach(async (doctorKey) => {
      const thisReport = report[doctorKey];
      let total = 0;
      const doctor = doctors.find((doc) => doc.id === doctorKey);

      if (doctor) {
        Object.keys(thisReport).forEach(async (reportKey) => {
          if (thisReport[reportKey] !== '' && reportKey !== 'doctorName' && reportKey !== 'doctorId') {
            if (reportKey === 'ekg') {
              total -= parseFloat(thisReport[reportKey]);
            } else {
              total += parseFloat(thisReport[reportKey]);
            }
          }
        });

        let doctorAmount = total * ((doctor.percentage || 100) / 100);

        if (report[doctorKey].imecash) {
          doctorAmount += report[doctorKey].imecash * 0.60;
        }

        if (report[doctorKey].imecard) {
          doctorAmount += report[doctorKey].imecard * 0.60;
        }

        const newPayrollReport = {
          doctor: thisReport.doctorId,
          clinic: location.id,
          reportDate: to,
          reportFrom: from,
          doctorAmount,
        };
        console.log('doctor report', newPayrollReport);

        const token = Utils.restoreJwtToken();

        try {
          const result = await ApiController.postPayrollReport(token, newPayrollReport);

          reportsGenerated += 1;
          reportIdsGenerated.push(result.clinicReportId);

          if (reportsGenerated === Object.keys(report).length + reportsSkipped) {
            const reportExportedResult
              = await ApiController.updateReport(
                reportId,
                Utils.restoreJwtToken(),
                {
                  copiedPayrollValues: true,
                  clinicReportIdsGenerated: reportIdsGenerated,
                }
            );

            this.setState({
              payrollReportLoading: false,
              reportButtonString: 'Copied report!',
              isReportButtonDisabled: true,
            });
          }
        } catch (e) {
          if (e.code === 403) {
            window.alert("You've been signed out due to inactivity.");
            this.props.history.push('/login');
          }
        }
      } else {
        // this doctor is mentioned on this report, but didn't earn anything
        reportsSkipped += 1;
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
      isReportButtonDisabled: true,
    });
  }

  _handleUndoReports = async () => {
    const token = Utils.restoreJwtToken();
    const { reportId } = this.props;

    this.setState({
      reportsUndoing: true,
    });

    const { doctorReportIds, clinicReportIds } = this.props;

    let doctorReportsToDelete = [...doctorReportIds];
    let clinicReportsToDelete = [...clinicReportIds];

    for (const doctorReportId of doctorReportIds) {
      console.log('Will delete report ', doctorReportId);
      const result = await ApiController.deleteDoctorReport(token, doctorReportId);
      console.log('Result: ', result);

      if (result.success) {
        doctorReportsToDelete = doctorReportsToDelete.filter((remainingReportId) => {
          return remainingReportId !== doctorReportId;
        });
      }
    };

    for (const clinicReportId of clinicReportIds) {
      console.log('Will delete report ', clinicReportId);
      const result = await ApiController.deleteClinicReport(token, clinicReportId);
      console.log('Result: ', result);

      if (result.success) {
        clinicReportsToDelete = clinicReportsToDelete.filter((remainingReportId) => {
          return remainingReportId !== clinicReportId;
        });
      }
    };

    // cleanup
    await ApiController.updateReport(
      reportId,
      token,
      {
        doctorReportIdsGenerated: [],
        clinicReportIdsGenerated: [],
        copiedDoctorValues: false,
        copiedPayrollValues: false,
      }
    );

    this.setState({
      reportsUndoing: false,
      isUndoReportDisabled: true,
      buttonString: 'Deleted reports. Close this window',
    });
    // TODO: I should tell the parent that the reports are out-of-sync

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
    const { from, to, report, location, onCloseClicked, copiedDoctorValues, copiedPayrollValues } = this.props;
    const { isReportButtonDisabled, reportButtonString, doctorReportLoading, payrollReportLoading, reportsUndoing, isUndoReportDisabled } = this.state;

    let grandTotal = 0;

    if (this.state.isEditing) {
      return this._renderEdit();
    }

    let buttonJsx;
    if (!copiedPayrollValues && !copiedDoctorValues) {
      buttonJsx = (
        <Button
          primary
          disabled={isReportButtonDisabled}
          loading={doctorReportLoading || payrollReportLoading}
          size="large"
          onClick={this._handleGenerateNewReports}
        >
          { reportButtonString }
        </Button>
      );
    } else if (copiedPayrollValues && !copiedDoctorValues) {
      buttonJsx = (
        <Button
          primary
          disabled={isReportButtonDisabled}
          loading={doctorReportLoading}
          size="large"
          onClick={this._handleNewDoctorReport}
        >
          { reportButtonString }
        </Button>
      );
    } else if (!copiedPayrollValues && copiedDoctorValues) {
      buttonJsx = (
        <Button
          primary
          disabled={isReportButtonDisabled}
          loading={payrollReportLoading}
          size="large"
          onClick={this._handleNewPayrollReport}
        >
          { reportButtonString }
        </Button>
      );
    } else if (copiedPayrollValues && copiedDoctorValues) {
      buttonJsx = (
        <div>
          <Button
            color="red"
            disabled={isUndoReportDisabled}
            loading={reportsUndoing}
            size="large"
            onClick={this._handleUndoReports}
          >
            { reportButtonString }
          </Button><br/>
          <strong>Warning:</strong> this will delete already exported reports.
        </div>

      );
    }

    const rowsHeaders = [
      'mhscDirect', 
      'ekg', 
      'wcbCheque', 
      'wcbDirect',
      'cash', 
      'card', 
      'imecash', 
      'imecard', 
      'cheque', 
      'other', 
      'misc', 
    ];
    
    return (
      <div className="summary-wrapper">
        <h3>
          <span>{ location.name }</span><br/>
          <span>{ moment.unix(from).format(DATE_FORMAT) }</span>
          <span> – </span>
          <span>{ moment.unix(to).format(DATE_FORMAT) }</span>
        </h3>

        <div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'flex-start',
              justifyContent: 'flex-start',
              flexWrap: 'nowrap',
              width: '100%',
              overflowX: 'scroll',
            }}
          >
            {
              Object.keys(report).map((reportKey) => {
                const doctorName = report[reportKey].doctorName;
                const doctorId = report[reportKey].doctorId;

                let doctorTotal = 0;

                let values = {};
                Object.keys(report[reportKey]).forEach((itemKey) => {
                  if (report[reportKey][itemKey] !== '' && itemKey !== 'doctorName' && itemKey !== 'doctorId') {

                    if (!isNaN(report[reportKey][itemKey])) {
                      if (itemKey === 'ekg') {
                        doctorTotal -= parseFloat(report[reportKey][itemKey]);
                      } else {
                        doctorTotal += parseFloat(report[reportKey][itemKey]);
                      }

                      values[itemKey] = parseFloat(report[reportKey][itemKey]);
                    }
                  }
                });
                grandTotal += doctorTotal;

                return (
                  <div
                    key={doctorName}
                    className="doctor-detail-line"
                    style={{padding: 16, minWidth: 200, textAlign: 'left' }}
                  >
                    <div>
                      <strong style={{ fontSize: '1.5rem' }}>{ doctorName }</strong>
                    </div>

                    { 
                      rowsHeaders.map((rowHeader) => {
                        const lineItem = values[rowHeader];
                        const key = `${doctorId}_${lineItem}`;

                        if (!lineItem) {
                          return (
                            <div key={key} style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between'}}>
                              <strong style={{ width: 100 }}>
                                {rowHeader}
                              </strong>
                              <span>--</span>
                            </div>
                          );
                        }

                        return (
                          <div key={key} style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between'}}>
                            <strong style={{ width: 100 }}>{rowHeader}:</strong>
                            <span>
                              {lineItem === 'ekg' && '('}
                              {lineItem.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                              {lineItem === 'ekg' && ')'}
                            </span>
                          </div>
                          );
                      })
                    }

                    <div>
                      {
                        // Object.keys(report[reportKey]).map((lineItem) => {
                        //   return (report[reportKey][lineItem] !== '' && lineItem !== 'doctorName' && lineItem !== 'doctorId') && (
                        //     <div key={`${doctorId}_${lineItem}`} style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
                              
                        //       { !rowsHeaders.includes(lineItem) 
                        //       ?
                        //         <span>--</span>
                        //       :
                        //         <span>
                        //           <span>
                        //             <strong>
                        //               {lineItem}
                        //             </strong>:&nbsp;
                        //           </span>

                        //           <span>
                        //           {lineItem === 'ekg' && '('}
                        //             ${
                        //             lineItem === 'mhscDirect'
                        //               ? report[reportKey]['ekg']
                        //                 ? (parseFloat(report[reportKey][lineItem] - report[reportKey]['ekg']).toFixed(2))
                        //                 : parseFloat(report[reportKey][lineItem]).toFixed(2)
                        //               : parseFloat(report[reportKey][lineItem]).toFixed(2)
                        //             }
                        //           {lineItem === 'ekg' && ')'}
                        //           </span>
                        //         </span>
                        //       }
                        //     </div>
                        //   )
                        // })
                      }
                    </div>
                    <div>
                      <span className="doctor-summary-line-amount" style={{ paddingTop: 8 }}>
                        <strong>TOTAL: { doctorTotal.toLocaleString('en-US', { style: 'currency', currency: 'USD' }) }</strong>
                      </span>
                    </div>
                  </div>
                )
              })
            }
          </div>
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
              { buttonJsx }
            </p>
            <Button size="mini" onClick={onCloseClicked}>Close</Button>
          </div>
        </div>
      </div>
    );
  }
}
