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
      agencyTotal: 0,
      cashCardTotal: 0,
      otherTotal: 0,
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

    this.setState({
      doctors: doctorResult.doctors,
    });
  }

  _onDoctorSearchChanged = (value) => {
    this.setState({
      doctorSearch: value,
    });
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
              return (
                <div style={{ border: '1px solid var(--plum)', padding: 8, margin: '0 8px' }}>
                  <div><h4>Dr. { doctor.firstName } { doctor.lastName }</h4></div>
                  <div />
                  <div>
                    $ <input placeholder="WCB Cheque" />
                  </div>
                  <div>
                    $ <input placeholder="WCB Direct Deposit" />
                  </div>
                  <div>
                    $ <input placeholder="MHSC" />
                  </div>
                  <div>
                    <span>WCB &amp; MHSC Total: $ { this.state.agencyTotal }</span>
                  </div>

                  <div>
                    $ <input placeholder="Cash" />
                  </div>
                  <div>
                    $ <input placeholder="Card" />
                  </div>
                  <div>
                    <span>Cash &amp; Card Total: $ {this.state.cashCardTotal}</span>
                  </div>

                  <div>
                    $ <input placeholder="Cheque" />
                  </div>
                  <div>
                    $ <input placeholder="Other" />
                  </div>
                  <div>
                    $ <input placeholder="Misc" />
                  </div>
                  <div>
                    <span>Other Total: { this.state.otherTotal }</span>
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
