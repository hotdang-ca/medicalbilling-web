import React from 'react';
import { withRouter } from 'react-router-dom';

import { Button, Form, Input, Message } from 'semantic-ui-react';
import { ApiController } from '../../utils/api';
import Utils from '../../utils';

import './styles.css';
import MomentLocaleUtils from 'react-day-picker/lib/src/addons/MomentLocaleUtils';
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
};

class DoctorZoneComponent extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      /**
       * Current task in this screen
       */
      task: undefined,

      /**
       * DoctorId provided by the URL
       */
      doctorId: undefined,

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
      this.props.history.push('/doctor-zone/signin');
      this.setState({
        task: TASKS.SignIn,
      });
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
      default:
        this.setState({
          task: TASKS.Dashboard,
        });
    }
  }

  _isPasswordGood = () => {
    const { newPassword, passwordConfirm } = this.state;

    return newPassword
      && newPassword.length >= 8
      && passwordConfirm === newPassword;
  }

  _handleLoggedIn = (doctor, token) => {
    Utils.storeDoctorJwtToken(token);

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
    const token = Utils.restoreDoctorJwtToken();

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
                    placeholder="Email Address"
                    type="email"
                    onChange={(e, v) => this.setState({
                      signinEmail: v.value,
                    })}
                  />
                </div>

                <div>
                  <strong>Password</strong>
                  <Input
                    placeholder="Password"
                    type="password"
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

        return (
          <div>
            Welcome to the Doctor Zone!
          </div>
        );
        break;

      default:
        return (<div>Nothing to do here, yet...</div>);
    }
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
