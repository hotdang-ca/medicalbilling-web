import React from 'react';
import { Button, Dropdown } from 'semantic-ui-react';
import DayPickerInput from 'react-day-picker/DayPickerInput';
import 'react-day-picker/lib/style.css';
import moment from 'moment';
import { withRouter } from 'react-router-dom';
import { formatDate, parseDate } from 'react-day-picker/moment';

import { ReportGenerator, ReportSummary } from '../../components';
import './styles.css';
import Utils from '../../utils';
import { ApiController } from '../../utils/api';

class NewReportScreenComponent extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      from: undefined,
      to: undefined,
      location: undefined,
      isReportSubmitted: false,
      isPostingReport: false,
      existingReports: [],
    };
  }

  componentDidMount() {
    if (this.props.user && !this.state.location) {
      this.setState({
        location: this.props.user.locations[0],
      });
    }

    this._fetchExistingReports();
  }

  _isDuplicateReport = (from, to, clinicId) => {
    const { existingReports } = this.state;

    if (!from || !to || !clinicId) {
      return false;
    }

    const fromTimestamp = moment(from).unix();
    const toTimestamp = moment(to).unix();

    const existingReport = existingReports.find((report) => {
      return report.from === fromTimestamp && report.to === toTimestamp && report.location === clinicId;
    });


    if (existingReport) {
      return true;
    } else {
      return false;
    }
  }

  _fetchExistingReports = async () => {
    const reportsResult = await ApiController.listReports(Utils.restoreJwtToken());
    this.setState({
      existingReports: reportsResult && reportsResult.reports && reportsResult.reports.sort((a, b) => a.from < b.from),
    });

  }

  _handleDayClick = (e) => {
    console.log('e', e);
  }

  _showFromMonth = () => {
    const { from, to } = this.state;
    if (!from) {
      return;
    }
    if (moment(to).diff(moment(from), 'months') < 2) {
      this.to.getDayPicker().showMonth(from);
    }
  }

  _handleFromChange = (from) => {
    // Change the from date and focus the "to" input field
    this.setState({ from });
  }

  _handleToChange = (to) => {
    this.setState({ to }, this._showFromMonth);
  }

  _renderAllTotals = (report) => {
    let grandTotal = 0;

    Object.keys(report).forEach((doctorKey) => {
      const doctorTotals = report[doctorKey];
      let doctorTotal = 0;
      doctorTotal += doctorTotals.wcbCheque ? parseFloat(doctorTotals.wcbCheque) : 0;
      doctorTotal += doctorTotals.wcbDirect ? parseFloat(doctorTotals.wcbDirect) : 0;
      doctorTotal += doctorTotals.mhscDirect ? parseFloat(doctorTotals.mhscDirect) : 0;
      doctorTotal -= doctorTotals.ekg ? parseFloat(doctorTotals.ekg) : 0;
      
      doctorTotal += doctorTotals.imecash ? parseFloat(doctorTotals.imecash) : 0;
      doctorTotal += doctorTotals.imecard ? parseFloat(doctorTotals.imecard) : 0;

      doctorTotal += doctorTotals.cash ? parseFloat(doctorTotals.cash) : 0;
      doctorTotal += doctorTotals.card ? parseFloat(doctorTotals.card) : 0;
      doctorTotal += doctorTotals.cheque ? parseFloat(doctorTotals.cheque) : 0;
      doctorTotal += doctorTotals.other ? parseFloat(doctorTotals.other) : 0;
      doctorTotal += doctorTotals.misc ? parseFloat(doctorTotals.misc) : 0;

      grandTotal += doctorTotal;
    });

    return grandTotal.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  }

  _renderSubmittedReport = () => {
    const { to, from, report } = this.state;

    const fromTimestamp = moment(from).unix();
    const toTimestamp = moment(to).unix();
    return (
      <ReportSummary
        from={fromTimestamp}
        to={toTimestamp}
        report={report}
        onCloseClicked={() => this.props.history.push('/dashboard')}
      />
    );
  }

  _renderLocationPicker = (locations) => {
    if (!locations) {
      return { text: 'No clinics available', value: '' };
    }

    const options = locations.map((location) => {

      const locationObject = this.props.locations && this.props.locations.find((loc) => {
        return loc.id === location;
      });

      if (locationObject) {
        const locationValue = { text: locationObject.name, value: locationObject.id };
        return locationValue;
      } else {
        return { text: '', value: '' };
      }
    });

    return (
      <Dropdown
        inline
        options={options}
        defaultValue={options[0] && options[0].value}
        onChange={(e, { value }) => this.setState({ location: value })}
      />
    );
  }

  render() {
    const { to, from, location, isReportSubmitted } = this.state;

    if (isReportSubmitted) {
      return this._renderSubmittedReport()
    }

    const modifiers = { start: from, end: to };

    const isDuplicate = this._isDuplicateReport(from, to, location);

    return (
      <div
        className="content-wrapper"
      >
        <div className="content-header">
          <div>
            <h3>New report</h3>
            <div>
              <DayPickerInput
                value={from}
                placeholder="From"
                format="LL"
                formatDate={formatDate}
                parseDate={parseDate}
                inputProps={{
                  readOnly: true,
                }}
                dayPickerProps={{
                  selectedDays: [from, { from, to }],
                  disabledDays: { after: to },
                  toMonth: to,
                  modifiers,
                  numberOfMonths: 2,
                  onDayClick: () => this.to.getInput().focus(),
                }}
                onDayChange={this._handleFromChange}
              />{' '}
              —{' '}
              <span>
                <DayPickerInput
                  ref={el => (this.to = el)}
                  value={to}
                  placeholder="To"
                  format="LL"
                  inputProps={{
                    readOnly: true,
                  }}
                  formatDate={formatDate}
                  parseDate={parseDate}
                    dayPickerProps={{
                    selectedDays: [from, { from, to }],
                    disabledDays: { before: from },
                    modifiers,
                    month: from,
                    fromMonth: to,
                    numberOfMonths: 2,
                  }}
                  onDayChange={this._handleToChange}
                />
              </span>
            </div>
          </div>

          <div>
            <h4>
            {
              this._renderLocationPicker(this.props.user.locations)
            }
            </h4>
            <Button
              loading={this.state.isPostingReport}
              primary
              disabled={
                !(
                  this.state.report
                  && this.state.to
                  && this.state.from
                )
              }
              onClick={async (e) => {
                this.setState({
                  isPostingReport: true,
                });

                const { from, to, report } = this.state;
                const reportPayload = {
                  from: moment(from).unix(),
                  to: moment(to).unix(),
                  location: this.state.location,
                  user: this.props.user.username,
                  report,
                };

                try {
                  await ApiController.postReport(Utils.restoreJwtToken(), reportPayload);

                  this.setState({
                    isReportSubmitted: true,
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
              Finish Report
            </Button>
          </div>
        </div>
        <div style={{ paddingTop: 64, height: '100%', width: '100%', border: '0px solid #f00' }}>
          {
            isDuplicate
            ? <div><h3>A report from this date range and clinic already exists...</h3></div>
            : <ReportGenerator
                location={this.state.location}
                onChange={(report) => {
                  this.setState({
                    report,
                    totalString: this._renderAllTotals(report),
                  });
                }}
              />
          }

          {
            !isDuplicate && <h3 style={{ paddingTop: 64 }}>Total: <strong>{this.state.totalString}</strong></h3>
          }

        </div>

      </div>
    );
  }
}

export const NewReportScreen = withRouter(NewReportScreenComponent);
