import React from 'react';

import moment from 'moment';
import { Accordion, Button } from 'semantic-ui-react';
import './styles.css';

const DATE_FORMAT = "MMM D";

/**
 * It's like the report summary, but with fancy interactions
 */
export class ReportDetails extends React.Component {
  _handleNewDoctorReport = () => {
    const { from, to, report, location, onCloseClicked } = this.props;
    console.log(this.props);
  }

  render() {
    const { from, to, report, location, onCloseClicked } = this.props;
    let grandTotal = 0;

    return (
      <div className="summary-wrapper">
        <h3>
          <span>{ location }</span><br/>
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
                if (itemKey !== 'doctorName' && itemKey !== 'doctorId') {
                  doctorTotal += parseFloat(report[reportKey][itemKey]);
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
                        return (lineItem !== 'doctorName' && lineItem !== 'doctorId') && (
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
            <p><Button primary size="large" onClick={() => window.print()}>Print</Button></p>
            <p>
              <Button
                primary
                size="large"
                onClick={this._handleNewDoctorReport}
              >
                Copy to Doctor Report
              </Button>

              <Button primary size="large">Copy to Clinic Payroll Report</Button>
            </p>
            <Button size="mini" onClick={onCloseClicked}>Close</Button>
          </div>
        </div>
      </div>
    );
  }
}
