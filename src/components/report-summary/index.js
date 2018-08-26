import React from 'react';
import moment from 'moment';
import { Button } from 'semantic-ui-react';
import './styles.css';

const DATE_FORMAT = "MMM D";

export const ReportSummary = ({ from, to, report, location, onCloseClicked }) => {
  let grandTotal = 0;
  // I want typescript!! Anyway, this should be a unix timestamp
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

          const firstName = reportKey.split('_')[0];
          const lastName = reportKey.split('_')[1];

          const doctorName = `${firstName} ${lastName}`;
          let doctorTotal = 0;

          Object.keys(report[reportKey]).forEach((itemKey) => {
            doctorTotal += parseFloat(report[reportKey][itemKey]);
          });
          grandTotal += doctorTotal;

          return (
            <div key={doctorName} className="doctor-summary-line">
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
            grandTotal.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
          }
        </span>
      </div>
      <div className="non-printable" style={{ marginTop: 32 }}>
        <Button primary size="large" onClick={() => window.print()}>Print</Button><br />
        <Button size="mini" onClick={onCloseClicked}>Close</Button>
      </div>
    </div>
  </div>);
}
