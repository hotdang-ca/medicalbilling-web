import React from 'react';
import moment from 'moment';
import { Button } from 'semantic-ui-react';
import './styles.css';

const DATE_FORMAT = "MMM D";

export const ReportSummary = ({ from, to, report, location, onCloseClicked }) => {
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

          let lineItemTotal = 0;

          Object.keys(report[reportKey]).forEach((itemKey) => {
            if (itemKey !== 'doctorName' && itemKey !== 'doctorId') {
              if (itemKey === 'ekg') {
                lineItemTotal -= parseFloat(report[reportKey][itemKey]);
              } else {
                lineItemTotal += parseFloat(report[reportKey][itemKey]);
              }
            }
          });
          grandTotal += lineItemTotal;

          return (
            <div key={doctorName} className="doctor-summary-line">
              <span>{ doctorName }</span>
              <span className="doctor-summary-line-amount">
                { lineItemTotal.toLocaleString('en-US', { style: 'currency', currency: 'USD' }) }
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
