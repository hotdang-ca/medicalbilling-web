import React from 'react';
import DoctorSearch from './doctor-search';

import './styles.css';
import { ApiController } from '../../utils/api';
import { restoreJwtToken } from '../../utils';
const VALID_INPUT_KEY_CODES = [
  "Backspace",
  "ArrowUp",
  "ArrowLeft",
  "ArrowDown",
  "ArrowRight",
  "Digit0",
  "Digit1",
  "Digit2",
  "Digit3",
  "Digit4",
  "Digit5",
  "Digit6",
  "Digit7",
  "Digit8",
  "Digit9",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "0",
  ".",
  "Tab",
];

export class ReportGenerator extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      doctorSearch: undefined,
      doctors: [],
      values: {},
    }
  }

  componentWillMount() {
    this._fetchData();
  }

  _fetchData = async () => {
    const token = restoreJwtToken();
    if (!token) {
      console.log('No token!');
      return;
    }

    const doctorResult = await ApiController.listDoctors(token);

    if (!doctorResult || typeof doctorResult.doctors === 'undefined') {
      return;
    }

    const filteredDoctors = doctorResult.doctors.filter((doctor) => {
      return doctor.locations.includes(this.props.location);
    });

    const initialReport = {};
    filteredDoctors.forEach((doc) => {
      initialReport[doc.id] = {
        doctorName: `${doc.firstName} ${doc.lastName}`,
        doctorId: doc.id,
      };
    });

    this.setState({
      values: initialReport,
      doctors: filteredDoctors,
    });
  }

  _onDoctorSearchChanged = (value) => {
    this.setState({
      doctorSearch: value,
    });
  }

  componentWillReceiveProps(nextProps) {
    if (nextProps.location !== this.props.location) {
      this.values = {};
      this._fetchData();
    }
  }

  _calculatedWCBValues = (key) => {
    const { values } = this.state;
    const doctorTotals = values[key];
    if (!doctorTotals) {
      return 0;
    }

    let wcbTotal = 0;
    wcbTotal += doctorTotals.wcbCheque ? parseFloat(doctorTotals.wcbCheque) : 0;
    wcbTotal += doctorTotals.wcbDirect ? parseFloat(doctorTotals.wcbDirect) : 0;
    return wcbTotal.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  }

  _calculatedMHSCValues = (key) => {
    const { values } = this.state;
    const doctorTotals = values[key];
    if (!doctorTotals) {
      return 0;
    }

    let mhscTotal = 0;
    mhscTotal += doctorTotals.mhscDirect ? parseFloat(doctorTotals.mhscDirect) : 0;
    return mhscTotal.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  }

  _calculatedCashCardValues = (key) => {
    const { values } = this.state;
    const doctorTotals = values[key];
    if (!doctorTotals) {
      return 0;
    }

    let cashCardTotal = 0;
    cashCardTotal += doctorTotals.cash ? parseFloat(doctorTotals.cash) : 0;
    cashCardTotal += doctorTotals.card ? parseFloat(doctorTotals.card) : 0;
    return cashCardTotal.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  }

  _calculatedOtherValues = (key) => {
    const { values } = this.state;
    const doctorTotals = values[key];
    if (!doctorTotals) {
      return 0;
    }

    let otherTotal = 0;
    otherTotal += doctorTotals.cheque ? parseFloat(doctorTotals.cheque) : 0;
    otherTotal += doctorTotals.other ? parseFloat(doctorTotals.other) : 0;
    otherTotal += doctorTotals.misc ? parseFloat(doctorTotals.misc) : 0;
    return otherTotal.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  }

  _renderDoctorTotals = (key) => {
    const { values } = this.state;
    const doctorTotals = values[key];
    if (!doctorTotals) {
      return 0;
    }

    let doctorTotal = 0;
    doctorTotal += doctorTotals.wcbCheque ? parseFloat(doctorTotals.wcbCheque) : 0;
    doctorTotal += doctorTotals.wcbDirect ? parseFloat(doctorTotals.wcbDirect) : 0;
    doctorTotal += doctorTotals.mhscDirect ? parseFloat(doctorTotals.mhscDirect) : 0;
    doctorTotal += doctorTotals.cash ? parseFloat(doctorTotals.cash) : 0;
    doctorTotal += doctorTotals.card ? parseFloat(doctorTotals.card) : 0;
    doctorTotal += doctorTotals.cheque ? parseFloat(doctorTotals.cheque) : 0;
    doctorTotal += doctorTotals.other ? parseFloat(doctorTotals.other) : 0;
    doctorTotal += doctorTotals.misc ? parseFloat(doctorTotals.misc) : 0;

    return doctorTotal.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  }

  _filterForValidEntries = (e) => {
    if (!VALID_INPUT_KEY_CODES.includes(e.key)) {
      e.preventDefault();
    }
  }

  _renderDoctorInputFields = () => {
    const { doctors } = this.state;

    if (doctors.length === 0) {
      return <div>No doctors at this location</div>;
    }

    return doctors.map((doctor) => {
      // perform a search
      if (this.state.doctorSearch && this.state.doctorSearch.length) {
        const firstNameSearch = doctor.firstName.search(this.state.doctorSearch);
        const lastNameSearch = doctor.lastName.search(this.state.doctorSearch);

        if (firstNameSearch === -1 && lastNameSearch === -1) {
          return null;
        }
      }

      const name = `${doctor.firstName}_${doctor.lastName}`;
      const key = doctor.id;

      return (
        <div key={key} className="doctor-card">
          <div><h4 alt={`${doctor.id}`}>Dr. { doctor.firstName } { doctor.lastName }</h4></div>
          <div />
          <div>
            $ <input
                placeholder="WCB Cheque"
                onKeyDown={this._filterForValidEntries}
                value={this.state.values[key] && this.state.values[key].wcbCheque}
                ref={(elem) => this.wcbChequeInput = elem}
                onChange={(e) => {
                  const { values } = this.state;
                  if (values[key]) {
                    values[key] = {
                      ...values[key],
                      wcbCheque: e.target.value,
                    };
                  } else {
                    values[key] = {
                      wcbCheque: e.target.value,
                    }
                  }

                  this.setState({
                    values,
                  }, () => {
                    this.props.onChange(values);
                  });
                }}
              />
          </div>
          <div>
            $ <input
                placeholder="WCB Direct Deposit"
                value={this.state.values[key] && this.state.values[key].wcbDirect}
                onKeyDown={this._filterForValidEntries}
                ref={(elem) => this.wcbDirectInput = elem}
                onChange={(e) => {
                  const { values } = this.state;

                  if (values[key]) {
                    values[key] = {
                      ...values[key],
                      wcbDirect: e.target.value,
                    };
                  } else {
                    values[key] = {
                      wcbDirect: e.target.value,
                    }
                  }

                  this.setState({
                    values,
                  }, () => {
                    this.props.onChange(values);
                  });
                }}
              />
          </div>
          <div className="total-row">
            <span>WCB Total:&nbsp;
            { this._calculatedWCBValues(key) }</span>
          </div>

          <div>
            $ <input
                placeholder="MHSC"
                onKeyDown={this._filterForValidEntries}
                value={this.state.values[key] && this.state.values[key].mhscDirect}
                onChange={(e) => {
                  const { values } = this.state;

                  if (values[key]) {
                    values[key] = {
                      ...values[key],
                      mhscDirect: e.target.value,
                    };
                  } else {
                    values[key] = {
                      mhscDirect: e.target.value,
                    }
                  }

                  this.setState({
                    values,
                  }, () => {
                    this.props.onChange(values);
                  });
                }}
              />
          </div>
          <div className="total-row">
            <span>MHSC Total:&nbsp;
            { this._calculatedMHSCValues(key) }</span>
          </div>

          <div>
            $ <input
                placeholder="Cash"
                onKeyDown={this._filterForValidEntries}
                value={this.state.values[key] && this.state.values[key].cash}
                onChange={(e) => {
                  const { values } = this.state;

                  if (values[key]) {
                    values[key] = {
                      ...values[key],
                      cash: e.target.value,
                    };
                  } else {
                    values[key] = {
                      cash: e.target.value,
                    }
                  }

                  this.setState({
                    values,
                  }, () => {
                    this.props.onChange(values);
                  });
                }}
              />
          </div>
          <div>
            $ <input
                value={this.state.values[key] && this.state.values[key].card}
                placeholder="Card"
                onKeyDown={this._filterForValidEntries}
                onChange={(e) => {
                  const { values } = this.state;

                  if (values[key]) {
                    values[key] = {
                      ...values[key],
                      card: e.target.value,
                    };
                  } else {
                    values[key] = {
                      card: e.target.value,
                    }
                  }

                  this.setState({
                    values,
                  }, () => {
                    this.props.onChange(values);
                  });
                }}
              />
          </div>
          <div className="total-row">
            <span>Cash &amp; Card Total:&nbsp;
            { this._calculatedCashCardValues(key) }</span>
          </div>

          <div>
            $ <input
                value={this.state.values[key] && this.state.values[key].cheque}
                placeholder="Cheque"
                onKeyDown={this._filterForValidEntries}
                onChange={(e) => {
                  const { values } = this.state;

                  if (values[key]) {
                    values[key] = {
                      ...values[key],
                      cheque: e.target.value,
                    };
                  } else {
                    values[key] = {
                      cheque: e.target.value,
                    }
                  }

                  this.setState({
                    values,
                  }, () => {
                    this.props.onChange(values);
                  });
                }}
              />
          </div>
          <div>
            $ <input
                placeholder="Other"
                onKeyDown={this._filterForValidEntries}
                value={this.state.values[key] && this.state.values[key].other}
                onChange={(e) => {
                  const { values } = this.state;

                  if (values[key]) {
                    values[key] = {
                      ...values[key],
                      other: e.target.value,
                    };
                  } else {
                    values[key] = {
                      other: e.target.value,
                    }
                  }

                  this.setState({
                    values,
                  }, () => {
                    this.props.onChange(values);
                  });
                }}
              />
          </div>
          <div>
            $ <input
                placeholder="Misc"
                onKeyDown={this._filterForValidEntries}
                value={this.state.values[key] && this.state.values[key].misc}
                onChange={(e) => {
                  const { values } = this.state;

                  if (values[key]) {
                    values[key] = {
                      ...values[key],
                      misc: e.target.value,
                    };
                  } else {
                    values[key] = {
                      misc: e.target.value,
                    }
                  }

                  this.setState({
                    values,
                  }, () => {
                    this.props.onChange(values);
                  });
                }}
              />
          </div>
          <div className="total-row">
            <span>Other Total:&nbsp;
            { this._calculatedOtherValues(key) }</span>
          </div>

          <div className="doctor-total">
            Total: <strong>{ this._renderDoctorTotals(key) }</strong>
          </div>
        </div>
      )
    });
  }

  render() {
    return (
      <div
        className="report-generator"
      >
        <DoctorSearch
          onSearchChange={this._onDoctorSearchChanged}
        />
        <div className="doctor-card-wrapper">
          { this._renderDoctorInputFields() }
        </div>

      </div>
    )
  }
}
