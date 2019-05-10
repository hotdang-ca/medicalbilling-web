import React from 'react';
import moment from 'moment';
import { Button } from 'semantic-ui-react';

import { ReportGenerator } from '../../components';

import { ApiController } from '../../utils/api';
import Utils from '../../utils';

export class ReportEdit extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      report: props.report,
      totalString: '',
      isPostingReport: false,
    };
  }

  componentDidMount() {
    this.setState({
      totalString: this._renderAllTotals(this.state.report),
    })
  }

  /**
   * This is a duplicate from report-details/index.js
   */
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
      doctorTotal += doctorTotals.imecash ? parseFloat(doctorTotals.imecash) : 0;
      doctorTotal += doctorTotals.imecard ? parseFloat(doctorTotals.imecard) : 0;

      doctorTotal += doctorTotals.cheque ? parseFloat(doctorTotals.cheque) : 0;
      doctorTotal += doctorTotals.other ? parseFloat(doctorTotals.other) : 0;
      doctorTotal += doctorTotals.misc ? parseFloat(doctorTotals.misc) : 0;

      grandTotal += doctorTotal;
    });

    return grandTotal.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  }

  _renderSaveButton = () => {
    const { isPostingReport } = this.state;
    return (
      <Button
        loading={isPostingReport}
        primary
        onClick={async (e) => {
          const token = Utils.restoreJwtToken();
          console.log('token', token);

          const { location, from, to, reportId } = this.props;
          const { report } = this.state;

          this.setState({
            isPostingReport: true,
          });

          const reportPayload = {
            reportId,
            report,
          };

          console.log("playload", reportPayload);

          try {
            // TODO: this should be a PUT
            ApiController.editReport(
              Utils.restoreJwtToken(),
              reportPayload,
            ).then((result) => {
              this.setState({
                isPostingReport: false,
              }, () => {
                window.alert('Report Updated.');
                this.props.history.push('/dashboard/admin/reports');
              });
            });
          } catch (e) {
            // maybe clear some settings, too...
            if (e.code === 403) {
              window.alert("You've been signed out due to inactivity.");
              this.props.history.push('/login');
            } else {
              window.alert(`There was an error: ${e}`);
            }
          }
        }}
      >
        Update Report
      </Button>
    )
  }

  render() {
    return (
      <div>
        <h3>Edit Report: {this.props.location.name}</h3>

        <ReportGenerator
          reportData={this.props.report}
          isAdmin={true}
          location={this.props.location.id}
          history={this.props.history}
          onChange={(report) => {
            this.setState({
              report,
              totalString: this._renderAllTotals(report),
            });
          }}
        />

        <h3>Total: {`${this.state.totalString}`}</h3>

        <Button
          onClick={() => this.props.onBackClicked()}
        >Back</Button>
        { this._renderSaveButton() }
      </div>
    )
  }
}
