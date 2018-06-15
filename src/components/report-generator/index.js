import React from 'react';
import DoctorSearch from './doctor-search';

import './styles.css';
import { ApiController } from '../../utils/api';
import { restoreJwtToken } from '../../utils';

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
    console.log('token', token);

    if (!token) {
      console.log('No token!');
      return;
    }

    const doctorResult = await ApiController.listDoctors(token);

    console.log(doctorResult);
    const filteredDoctors = doctorResult.doctors.filter((doctor) => {
      return doctor.location === this.props.location;
    });

    this.setState({
      doctors: filteredDoctors,
    });
  }

  _onDoctorSearchChanged = (value) => {
    this.setState({
      doctorSearch: value,
    });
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
    return wcbTotal;
  }

  _calculatedMHSCValues = (key) => {
    const { values } = this.state;
    const doctorTotals = values[key];
    if (!doctorTotals) {
      return 0;
    }

    let mhscTotal = 0;
    mhscTotal += doctorTotals.mhscDirect ? parseFloat(doctorTotals.mhscDirect) : 0;
    return mhscTotal;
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
    return cashCardTotal;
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
    return otherTotal;
  }

  render() {
    const { doctors } = this.state;

    return (
      <div
        className="report-generator"
      >
        <div>
          <DoctorSearch
            onSearchChange={this._onDoctorSearchChanged}
          />
        </div>

        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'row', width: '100%', overflowX: 'scroll' }}>
          {
            doctors && doctors.length && doctors.map((doctor) => {

              // perform a search
              if (this.state.doctorSearch && this.state.doctorSearch.length) {
                const firstNameSearch = doctor.firstName.search(this.state.doctorSearch);
                const lastNameSearch = doctor.lastName.search(this.state.doctorSearch);

                if (firstNameSearch === -1 && lastNameSearch === -1) {
                  return null;
                }
              }

              const key = `${doctor.firstName}_${doctor.lastName}`;

              return (
                <div key={key} style={{ border: '1px solid var(--plum)', padding: 8, margin: '0 8px' }}>
                  <div><h4>Dr. { doctor.firstName } { doctor.lastName }</h4></div>
                  <div />
                  <div>
                    $ <input
                        placeholder="WCB Cheque"
                        value={this.state.values[key] && this.state.values[key].wcbCheque}
                        ref={(elem) => this.wcbChequeInput = elem}
                        onChange={(e) => {
                          const { values } = this.state;
                          console.log('e', e.target.value);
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
                          });
                        }}
                      />
                  </div>
                  <div>
                    $ <input
                        placeholder="WCB Direct Deposit"
                        value={this.state.values[key] && this.state.values[key].wcbDirect}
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
                          });
                        }}
                      />
                  </div>
                  <div>
                    <span>WCB Total: $&nbsp;
                    { this._calculatedWCBValues(key) }</span>
                  </div>

                  <div>
                    $ <input
                        placeholder="MHSC"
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
                          });
                        }}
                      />
                  </div>
                  <div>
                    <span>MHSC Total: $&nbsp;
                    { this._calculatedMHSCValues(key) }</span>
                  </div>

                  <div>
                    $ <input
                        placeholder="Cash"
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
                          });
                        }}
                      />
                  </div>
                  <div>
                    $ <input
                        value={this.state.values[key] && this.state.values[key].card}
                        placeholder="Card"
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
                          });
                        }}
                      />
                  </div>
                  <div>
                    <span>Cash &amp; Card Total: $&nbsp;
                    { this._calculatedCashCardValues(key) }</span>
                  </div>

                  <div>
                    $ <input
                        value={this.state.values[key] && this.state.values[key].cheque}
                        placeholder="Cheque"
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
                          });
                        }}
                      />
                  </div>
                  <div>
                    $ <input
                        placeholder="Other"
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
                          });
                        }}
                      />
                  </div>
                  <div>
                    $ <input
                        placeholder="Misc"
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
                          });
                        }}
                      />
                  </div>
                  <div>
                    <span>Other Total: $&nbsp;
                    { this._calculatedOtherValues(key) }</span>
                  </div>

                </div>
              )
            })
          }
        </div>
      </div>
    )
  }
}
