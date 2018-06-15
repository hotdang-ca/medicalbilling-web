import React from 'react';
import { Button } from 'semantic-ui-react';
import DayPickerInput from 'react-day-picker/DayPickerInput';
import 'react-day-picker/lib/style.css';
import moment from 'moment';
import { formatDate, parseDate } from 'react-day-picker/moment';

import { ReportGenerator } from '../../components';
import './styles.css';

export class NewReportScreen extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      from: undefined,
      to: undefined,
    };
  }

  _handleDayClick = (e) => {
    console.log('e', e);
  }

  focusTo = () => {
    // Focus to `to` field. A timeout is required here because the overlays
    // already set timeouts to work well with input fields
    this.timeout = setTimeout(() => this.to.getInput().focus(), 0);
  }

  showFromMonth = () => {
    const { from, to } = this.state;
    if (!from) {
      return;
    }
    if (moment(to).diff(moment(from), 'months') < 2) {
      this.to.getDayPicker().showMonth(from);
    }
  }

  handleFromChange = (from) => {
    // Change the from date and focus the "to" input field
    this.setState({ from });
  }

  handleToChange = (to) => {
    this.setState({ to }, this.showFromMonth);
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

  render() {
    const { to, from } = this.state;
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
                onDayChange={this.handleFromChange}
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
                  onDayChange={this.handleToChange}
                />
              </span>
            </div>
          </div>

          <div>
            <h4>{this.props.user.location}</h4>
            <Button
              primary
              disabled={
                !(
                  this.state.report
                  && this.state.to
                  && this.state.from
                )
              }
              onClick={(e) => {
                const { from, to, report, location } = this.state;
                const reportPayload = {
                  from: moment(from).unix(),
                  to: moment(to).unix(),
                  location: this.props.user.location,
                  user: this.props.user.username,
                  report,
                };

                console.log('New report: ', reportPayload);
              }}
            >
              Finish Report
            </Button>
          </div>
        </div>
        <div style={{ height: '100%', width: '100%', border: '0px solid #f00' }}>
          <ReportGenerator
            location={this.props.user.location}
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
