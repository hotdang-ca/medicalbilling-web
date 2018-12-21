import React from 'react';
import { withRouter } from 'react-router-dom';

import { Button, Form, Input, Message } from 'semantic-ui-react';
import { ApiController } from '../../utils/api';

import './styles.css';

class DoctorZoneComponent extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      task: undefined,
      doctorId: undefined,
      isResettingPassword: false,
    };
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

    switch (action) {
      case 'password-reset':
        this.setState({
          task: 'password-reset',
          doctorId,
        });
        break;

      default:
    }
  }

  _isPasswordGood = () => {
    const { newPassword, passwordConfirm } = this.state;

    return newPassword
      && newPassword.length >= 8
      && passwordConfirm === newPassword;
  }

  _renderTask = (task) => {
    switch (task) {
      case 'password-reset':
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
