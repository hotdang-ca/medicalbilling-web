import React from 'react';
import { Button, Dropdown } from 'semantic-ui-react';
import moment from 'moment';
import { withRouter } from 'react-router-dom';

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
      isMHSC: true,
    };
  }

  componentDidMount() {
    if (this.props.user && !this.state.location) {
      this.setState({
        location: this.props.user.locations[0],
      });
    }

    this._fetchExistingReports();
    this._fetchDateRanges();
  }

  _isDuplicateReport = (from, to, clinicId) => {
    const { existingReports } = this.state;

    if (!from || !to || !clinicId) {
      return false;
    }

    const existingReport = existingReports.find((report) => {
      return report.from === from && report.to === to && report.location === clinicId;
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

  _fetchDateRanges = async () => {
    const dateRanges = await ApiController.getDateRanges(Utils.restoreJwtToken());
    // allow last week
    // disallow older
    // disallow newer + 1 week

    const dateRangeSelect = dateRanges
      .filter((dateRange) => {
        const twoWeeksAgo = moment().subtract(3, 'weeks').unix();
        const fourWeeksFromNow = moment().add(4, 'weeks').unix();
        const isInRange = twoWeeksAgo < dateRange.start && fourWeeksFromNow > dateRange.end;

        // TODO: also filter based on if we already have a report for that range.
        return isInRange;
      })
      .map((dateRange) => ({
        key: dateRange.number,
        text: dateRange.desc,
        value: dateRange.number,
      }));

    this.setState({
      dateRanges,
      dateRangeSelect,
    });
  }

  _handleDayClick = (e) => {
    console.log('e', e);
  }

  _handleDateRangeChanged = (from, to) => {
    this.setState({ from, to });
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

    return (
      <ReportSummary
        from={from}
        to={to}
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
              <Dropdown
                placeholder="Select Date Range"
                fluid
                selection
                options={this.state.dateRangeSelect}
                onChange={(e, { value }) => {
                  const { dateRanges } = this.state;
                  const { start, end, desc, number, isMHSC } = dateRanges.find((dateRange) => dateRange.number === value);
                  this._handleDateRangeChanged(start, end);

                  this.setState({
                    isMHSC,
                  });
                }}
              />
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
                  from,
                  to,
                  location: this.state.location,
                  user: this.props.user.username,
                  report,
                };

                debugger;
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
                includeMHSC={this.state.isMHSC}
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
