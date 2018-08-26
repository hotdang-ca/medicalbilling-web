import React from 'react';

import moment from 'moment';
import { Accordion, Button } from 'semantic-ui-react';
import './styles.css';

const DATE_FORMAT = "MMM D";

/**
 * It's like the report summary, but with fancy interactions
 */
export class ReportDetails extends React.Component {
  _renderAccordionForReportElement = (reportElement) => {
    const panelArray = [];

    console.log('Report Element', reportElement);
    Object.keys(reportElement).forEach((elem) => {
      panelArray.push({
      });
    });
    return panelArray;
  }

  render() {
    const { from, to, report, location, onCloseClicked } = this.props;
    let grandTotal = 0;

    return (
      <div className="summary-wrapper">
        <h3>
          <span>{ location }</span><br/>
          <span>{ moment(from * 1000).format(DATE_FORMAT) }</span>
          <span> – </span>
          <span>{ moment(to * 1000).format(DATE_FORMAT) }</span>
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

              const panels = this._renderAccordionForReportElement(doctorName, report[reportKey]);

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
                        const thisItem = report[reportKey];
                        console.log('This Item', lineItem);

                        return (
                          <div key={`${doctorName}_${lineItem}`} style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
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
            <Button primary size="large" onClick={() => window.print()}>Print</Button><br />
            <Button size="mini" onClick={onCloseClicked}>Close</Button>
          </div>
        </div>
      </div>
    );
  }
}
