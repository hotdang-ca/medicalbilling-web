import React from 'react';
import { withRouter, Link } from 'react-router-dom';
import moment from 'moment';
import { Button, Form, Input, Message, Loader } from 'semantic-ui-react';

import { ApiController } from '../../utils/api';
import Utils from '../../utils';
import './styles.css';
import { isUndefined } from 'util';

const TASKS = {
  /**
   * Doctor responding to password reset email
   */
  PasswordReset: 'password-reset',

  /**
   * Doctor attempting sign-in
   */
  SignIn: 'signin',

  /**
   * Doctor Dashboard
   */
  Dashboard: 'dashboard',

  /**
   * Doctor viewing an individual report
   */
  ViewReport: 'view-report',

  /**
   * Viewing a list of reports
   */
  ViewAllReports: 'view-all-reports',
};

const DATE_FORMAT = "MMM D";
class DoctorZoneComponent extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      /**
       * Current task in this screen
       */
      task: undefined,

      /**
       * A list of clinics for various things
       */
      clinics: undefined,

      /**
       * DoctorId provided by the URL, usable only by reset password
       */
      doctorId: undefined,

      /**
       * Array of reports for this doctor
       */
      doctorReports: undefined,

      /**
       * The detailed doctor object
       */
      doctor: undefined,

      /**
       * Any top messages we want to show
       */
      message: undefined,

      /**
       * Reset password network activity is running
       */
      isResettingPassword: false,

      /**
       * Email address entered for doctor sign in
       */
      signinEmail: undefined,

      /**
       * Password used for doctor sign in
       */
      signinPassword: undefined,
    };
  }

  componentDidMount() {
    if (this._isAuthorized()) {
      this.props.history.push('/doctor-zone/dashboard');
      this.setState({
        task: TASKS.Dashboard,
      });
    } else {
      // except if we are resetting password
      if (this.state.task !== TASKS.PasswordReset) {
        this.props.history.push('/doctor-zone/signin');
        this.setState({
          task: TASKS.SignIn,
        });
      }
    }
  }

  componentWillMount() {
    const { search } = this.props.history.location;
    const { action } = this.props.match.params;
    if (!action) {
      return;
    }

    let doctorId;

    if (search) {
      const params = new URLSearchParams(search);
      doctorId = params.get("doctor");
    }

    // Set task based on URI
    switch (action) {
      case TASKS.PasswordReset:
        this.setState({
          task: TASKS.PasswordReset,
          doctorId,
        });
        break;
      case TASKS.SignIn:
        this.setState({
          task: TASKS.SignIn,
        });
        break;
      case TASKS.Dashboard:
        this.setState({
          task: TASKS.Dashboard,
        });
        break;
      default:
        this.setState({
          task: TASKS.Dashboard,
        });
    }
  }

  _signOut = () => {
    Utils.destroyJwtToken(true);

    this.setState({
      task: TASKS.SignIn,
      doctor: undefined,
      signinEmail: undefined,
      signinPassword: undefined,
      doctorReport: undefined,
      clinic: undefined,
      message: undefined,
    });

    this.props.history.push('/doctor-zone');
  }

  _isPasswordGood = () => {
    const { newPassword, passwordConfirm } = this.state;

    return newPassword
      && newPassword.length >= 8
      && passwordConfirm === newPassword;
  }

  _handleLoggedIn = (doctor, token) => {
    Utils.storeJwtToken(token, true);

    this.setState({
      message: "Sign in successful. Redirecting..."
    });

    setTimeout(() => {
      this.props.history.push('/doctor-zone/dashboard');
      this.setState({
        task: TASKS.Dashboard,
      });
    }, 1000);
  }

  _isAuthorized = () => {
    const token = Utils.restoreJwtToken(true);

    console.log('token', token);
    return !!token;
  }

  _renderTask = (task) => {
    switch (task) {
      case TASKS.PasswordReset:
        return (
          <div className="password-reset-container">
            <h3>Reset Password</h3>
            <div>
              <Form className="password-reset-form">
                <div>
                  {
                    this.state.message &&
                      <Message positive>
                        <Message.Header>Notice:</Message.Header>
                        <p>{this.state.message}</p>
                        { this.state.jsx }
                      </Message>
                  }
                  <strong>Please set a new password:</strong>
                  <Input
                    placeholder="New password"
                    type="password"
                    onChange={(e, v) => this.setState({
                      newPassword: v.value,
                    })}
                  />
                </div>

                <div>
                  <strong>Please verify your password:</strong>
                  <Input
                    placeholder="Confirm Password"
                    type="password"
                    onChange={(e, v) => this.setState({
                      passwordConfirm: v.value,
                    })}
                  />
                </div>

                <Button
                  primary
                  loading={this.state.isResettingPassword}
                  disabled={!this._isPasswordGood()}
                  onClick={async () => {
                    this.setState({
                      isResettingPassword: true,
                    });

                    const success = await ApiController.setNewDoctorPassword(this.state.doctorId, this.state.newPassword);

                    this.setState({
                      isResettingPassword: false,
                      message: 'Password reset!',
                      jsx: (
                          <Button
                            primary
                            onClick={() => {
                              this.setState({
                                task: TASKS.SignIn,

                                signinEmail: undefined,
                                signinPassword: undefined,
                                newPassword: undefined,
                                passwordConfirm: undefined,
                                message: undefined,
                                jsx: undefined,
                              });
                              this.props.history.push('/doctor-zone/signin');
                            }}
                          >Proceed to Sign In</Button>
                      ),
                    });
                  }}
                >
                  Reset Password
                </Button>
              </Form>
            </div>
          </div>
        );
        break;
      case TASKS.SignIn:
        return (
          <div className="doctor-signin-container">
            <h3>Doctor Sign In</h3>
            <div>
              <Form className="doctor-signin-form">
                <div>
                  {
                    this.state.message &&
                      <Message
                        positive={!this.state.error}
                        negative={this.state.error}
                      >
                        <Message.Header>Notice:</Message.Header>
                        <p>{this.state.message}</p>
                      </Message>
                  }

                  <strong>Email Address</strong>
                  <Input
                    id="email"
                    placeholder="Email Address"
                    type="email"
                    defaultValue=''
                    onChange={(e, v) => this.setState({
                      signinEmail: v.value,
                    })}
                  />
                </div>

                <div>
                  <strong>Password</strong>
                  <Input
                    id="password"
                    placeholder="Password"
                    type="password"
                    defaultValue=''
                    onChange={(e, v) => this.setState({
                      signinPassword: v.value,
                    })}
                  />
                </div>

                <Button
                  primary
                  loading={this.state.isSigningIn}
                  disabled={( !this.state.signinEmail || ! this.state.signinPassword )}
                  onClick={async () => {
                    const { signinEmail, signinPassword } = this.state;

                    this.setState({
                      isSigningIn: true,
                    });

                    ApiController.signinDoctor(signinEmail, signinPassword).then((loginResult) => {
                      console.log('result', loginResult);

                      if (loginResult && loginResult.success) {
                        const { doctor, token } = loginResult;

                        this.setState({
                          isSigningIn: false,
                          error: undefined,
                        }, () => {
                          this._handleLoggedIn(doctor, token);
                        });
                      }

                      if (!loginResult || loginResult.error) {
                        this.setState({
                          error: loginResult.error,
                          isSigningIn: false,
                          message: loginResult.error,
                        });
                      }
                    });
                  }}
                >
                  Sign In
                </Button>
              </Form>
            </div>
          </div>
        );
        break;
      case TASKS.Dashboard:
        if (!this._isAuthorized()) {
          return (<div>Sign-in expired. <a href="/doctor-zone/signin/">Sign In Again</a></div>);
        }

        const token = Utils.restoreJwtToken(true);
        if (!token || token === "undefined") {
          console.log("There's a problem with your login.");
          return (<div>
            You seem to have been signed out. Login <Link to="/doctor-zone/signin" onClick={() => this.setState({ task: TASKS.SignIn })}>here</Link>.
          </div>);
        }

        const tokenObject = Utils.parseJwtToken(token);
        if (!this.state.doctorReports) { // or the reports are empty
          // doctorId = 0;
          ApiController.getDoctorByEmail(tokenObject.sub, token)
          .then((doctorObject) => {
            if (doctorObject && doctorObject.doctor && doctorObject.doctor.length > 0) {
              let { doctor } = doctorObject;
              doctor = doctor[0]; // so fucked up... mongo...
              ApiController.listDoctorReports(doctor.id, token).then((doctorReportsArray) => {

                this.setState({
                  doctorReports: doctorReportsArray.doctorReports,
                  doctor,
                });
              }).catch((err) => {
                console.log(err);
                this.setState({
                  doctorReports: [''],
                });
              });
            } else {
              this.setState({
                doctorReports: [''],
              });
            }
          })
          .catch((err) => {
            console.log('error', err);
            this.setState({
              doctorReports: [''],
            });
          });
        }

        const { doctor } = this.state;

        if (!doctor || !this.state.doctorReports) {
          return <div>
            <div><Loader active inline /><br/>Loading...</div>
            <p>Trouble? Try <a href="" onClick={() => { window.location.reload(); }}>reloading</a>, or <a href="/doctor-zone/signin" onClick={() => {this.setState({ task: TASKS.SignIn })}}>signing in</a> again.</p>
          </div>;
          // And maybe offer the chance to reload...
        }
        return (
          <div>
            <h3>{doctor.firstName} {doctor.lastName} Reports</h3>

            <div>
              <Button
                negative
                onClick={() => this._signOut()}
              > Sign Out
              </Button>&nbsp;
              <Button
                primary
                onClick={() => {
                  this.setState({
                    task: TASKS.ViewAllReports,
                  });
                }}
              >
                View Historical Report
              </Button>
            </div>

            {
              this.state.doctorReports.length === 0
              ? <span>No reports</span>
              : <span>{this.state.doctorReports.length} report{this.state.doctorReports.length > 1 ? 's' : ''}</span>
            }

            {
              this.state.doctorReports
                .sort((a,b) => a.reportDate > b.reportDate)
                .map((doctorReport, idx) => {
                  return (
                    <div key={idx} className="report-item">
                      <div>
                        <strong>Report Date:</strong>
                        { moment(doctorReport.reportDate * 1000).format(DATE_FORMAT) }
                        <br/>
                        <strong>Amount: </strong>
                        {(doctorReport.total - doctorReport.clinicAmount).toLocaleString('en-US', { style: 'currency', currency: 'USD', })}<br/>
                      </div>

                      <div>
                        <Button
                          primary
                          onClick={async () => this.setState({
                            task: TASKS.ViewReport,
                            viewingReport: doctorReport,
                          })}
                        >View Report
                        </Button>
                      </div>
                    </div>
                  );
                })
            }
          </div>
        );
        break;

      case TASKS.ViewReport:
        const { viewingReport } = this.state;
        if (!viewingReport) {
          return (
            <div className="viewing-report-container">
              <h3>Error viewing report</h3>
              <Button
                onClick={() => this.setState({
                  task: TASKS.Dashboard,
                  viewingReport: undefined,
                })}
              >
                Back
              </Button>
            </div>
          );
        }

        if (!this.state.clinics) {
          ApiController.listLocations(Utils.restoreJwtToken(true)).then((locations) => {
            const { clinics } = locations;
            this.setState({
              clinics,
            });

          }).catch((err) => {
            console.log('Api Error', err);
          });
        }

        return (
          <div className="viewing-report-container">
            { this._renderReportRow(viewingReport, this.state.clinics)}

            <Button
              onClick={() => this.setState({
                task: TASKS.Dashboard,
                viewingReport: undefined,
              })}
            >
              Back
            </Button>
          </div>);
        break;

      case TASKS.ViewAllReports:
        return (
          <div style={{width: '100%'}}>
            <h3>Historical Report</h3>

            <Button
              onClick={() => this.setState({
                task: TASKS.Dashboard,
              })}
            >Back</Button>
            <div className="doctor-historical-report-entries doctor-card-wrapper">
              {
                this.state.doctorReports.sort((a, b) => {
                  return a.reportDate < b.reportDate;
                }).map((thisReport) => {
                  return this._renderReportRow(thisReport);
                })
              }
            </div>
            <Button
              primary
              onClick={() => window.print()}
            >Print</Button>
          </div>
        )
      default:
        return (<div>Nothing to do here, yet...</div>);
    }
  }

  _renderReportRow = (report, locations) => {
    let wcbTotal = 0;
    let mhscTotal = 0;
    let ekgTotal = 0;
    let privatePay = 0;
    let invoice = 0;
    let locationId = report.clinic;

    if (report && report.lineItems) {
      report.lineItems.forEach((item, idx) => {
        const itemKey = Object.keys(item)[0];
        switch (itemKey) {
          case 'wcbCheque':
          case 'wcbDirect':
            wcbTotal += parseFloat(item[itemKey]);
            break;
          case 'mhscDirect':
            mhscTotal += parseFloat(item[itemKey]);
            break;
          case 'ekg':
            mhscTotal -= parseFloat(item[itemKey]);
            ekgTotal += parseFloat(item[itemKey]);
            break;
          case 'cash':
          case 'card':
          case 'cheque':
          case 'other':
          case 'misc':
            privatePay += parseFloat(item[itemKey]);
            break;
        }
      });
    } else {
      alert("There is a problem with this report.");
      return <div>problem</div>
    }

    let locationName = '';
    if (locations) {
      const location = locations.filter((location) => {
        return location.id === locationId
      });

      if (location && location.length === 1) {
        locationName = location[0].name;
      }
    }

    return (
      <div>
        <p>
          <strong>Date of Payment:</strong>
          { moment(report.reportDate * 1000).format(DATE_FORMAT) }
        </p>
        <p>
          <strong>Location:</strong>
          { locationName }
        </p>
        <div className="line-items">
          <div className="line-item">
            <div className="line-item-caption">MHSC:</div>
            <div className="line-item-content">$ { mhscTotal.toFixed(2) }</div>
          </div>

          {
            ekgTotal > 0 &&
            <div className="line-item">
              <div className="line-item-caption">EKG:</div>
              <div className="line-item-content">$ { ekgTotal.toFixed(2) }</div>
            </div>
          }

          <div className="line-item">
            <div className="line-item-caption">WCB:</div>
            <div className="line-item-content">$ { wcbTotal.toFixed(2) }</div>
          </div>

          <div className="line-item">
            <div className="line-item-caption">Private Pay:</div>
            <div className="line-item-content">$ { privatePay.toFixed(2) }</div>
          </div>

          <div className="line-item">
            <div className="line-item-caption">Invoice:</div>
            <div className="line-item-content">$ { invoice.toFixed(2) }</div>
          </div>

          <hr/>
          <div className="line-item">
            <div className="line-item-caption">TOTAL:</div>
            <div className="line-item-content">$ { report.total.toFixed(2) }</div>
          </div>

          <div className="line-item">
            <div className="line-item-caption">Physician Amount</div>
            <div className="line-item-content">$ { report.doctorAmount.toFixed(2) }</div>
          </div>

          <div className="line-item">
            <div className="line-item-caption">Clinic Amount</div>
            <div className="line-item-content">$ { report.clinicAmount.toFixed(2) }</div>
          </div>
        </div>
      </div>
    );
  }

  render() {
    return (
      <div className="doctor-zone-container">
        <h2>Doctor Zone</h2>
        <div className="action-container">
          { this._renderTask(this.state.task) }
        </div>
      </div>
    );
  }
}

export const DoctorZoneScreen = withRouter(DoctorZoneComponent);
