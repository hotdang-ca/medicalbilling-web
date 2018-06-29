import React from 'react';
import { Button, Dropdown } from 'semantic-ui-react';
import DayPickerInput from 'react-day-picker/DayPickerInput';
import 'react-day-picker/lib/style.css';
import moment from 'moment';
import { withRouter } from 'react-router-dom';
import { formatDate, parseDate } from 'react-day-picker/moment';

import { ReportGenerator } from '../../components';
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
    };
  }

  componentDidMount() {
    if (this.props.user && !this.state.location) {
      this.setState({
        location: this.props.user.locations[0],
      });
    }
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
    const { to, from, report, location } = this.state;
    let grandTotal = 0;

    return (
      <div className="summary-wrapper">
        <h3>
        <span>{ moment(from).format('MMM d') }</span>
        <span> – </span>
        <span>{ moment(to).format('MMM d') }</span>
        <br />
        Report Saved
        </h3>

        <div>
          {
            Object.keys(report).map((reportKey) => {

              const firstName = reportKey.split('_')[0];
              const lastName = reportKey.split('_')[1];

              const doctorName = `Dr. ${firstName} ${lastName}`;
              let doctorTotal = 0;

              Object.keys(report[reportKey]).forEach((itemKey) => {
                doctorTotal += parseFloat(report[reportKey][itemKey]);
                grandTotal += doctorTotal;
              });

              return (
                <div className="doctor-summary-line">
                  <span>{ doctorName }</span>
                  <span className="doctor-summary-line-amount">
                    { doctorTotal.toLocaleString('en-US', { style: 'currency', currency: 'USD' }) }
                  </span>
                </div>
              )
            })
          }
          <div className="doctor-summary-line">
            <span><strong>TOTAL:</strong></span>
            <span className="doctor-summary-line-amount">
              {
                this.state.totalString.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
              }
            </span>
          </div>
          <div className="non-printable" style={{ marginTop: 32 }}>
            <Button primary size="large" onClick={() => window.print()}>Print</Button><br />
            <Button size="mini" onClick={() => this.props.history.push('/dashboard')}>Close</Button>
          </div>
        </div>
      </div>
    );
  }

  _renderLocationPicker = (locations) => {
    const options = locations.map((location) => {
      const locationObject = this.props.locations && this.props.locations.filter((loc) => {
        return loc.id === location;
      })[0];

      return { text: locationObject.name, value: locationObject.id }
    });

    return (
      <Dropdown
        inline
        options={options}
        defaultValue={options[0].value}
        onChange={(e, { value }) => this.setState({ location: value })}
      />
    );
  }

  render() {
    const { to, from, isReportSubmitted } = this.state;

    if (isReportSubmitted) {
      return this._renderSubmittedReport()
    }

    const modifiers = { start: from, end: to };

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

                const { from, to, report, location } = this.state;
                const reportPayload = {
                  from: moment(from).unix(),
                  to: moment(to).unix(),
                  location: this.state.location,
                  user: this.props.user.username,
                  report,
                };

                const result = await ApiController.postReport(Utils.restoreJwtToken(), reportPayload);

                this.setState({
                  isReportSubmitted: true,
                });
              }}
            >
              Finish Report
            </Button>
          </div>
        </div>
        <div style={{ paddingTop: 64, height: '100%', width: '100%', border: '0px solid #f00' }}>
          <ReportGenerator
            location={this.state.location}
            onChange={(report) => {
              this.setState({
                report,
                totalString: this._renderAllTotals(report),
              });
            }}
          />
        </div>
        <h3>Total: <strong>{this.state.totalString}</strong></h3>
      </div>
    );
  }
}

export const NewReportScreen = withRouter(NewReportScreenComponent);
