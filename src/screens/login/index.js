import React from 'react';
import { Message, Loader, Input, Form, Button } from 'semantic-ui-react';

import { ApiController } from '../../utils/api';

import './styles.css';

class LoginScreenComponent extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      error: undefined,
      isLoading: false,
      username: undefined,
      password: undefined,
    }
  }

  _handleLoginClicked = async () => {
    this.setState({
      isLoading: true,
      error: undefined,
    });

    const { username, password } = this.state;
    // api controller login

    const loginResult = await ApiController.signIn(username, password);

    if (loginResult.success) {
      const { user, token } = loginResult;

      this.setState({
        isLoading: false,
      }, () => {
        this.props.handleLoggedIn(user, token);
      });
    }

    if (loginResult.error) {
      this.setState({
        error: loginResult.error,
        isLoading: false,
      });

      return;
    }
  }

  _renderForm = () => {
    const { username, password, isLoading, error } = this.state;
    return (
      <div>
       {
          error &&
          <Message header="Sign In Error" content={error} />
        }
        <Form className="login-form">
          <Input
            icon="user"
            placeholder="user name"
            onChange={(e, v) => {
              this.setState({
                username: v.value,
              });
            }}
          />

          <Input
            icon="lock"
            placeholder="password"
            type="password"
            onChange={(e, v) => {
              this.setState({
                password: v.value,
              });
            }}
          />

          <div>
            <Button
              onClick={this._handleLoginClicked}
              primary
              fluid
              disabled={
                !(username && password)
              }
              loading={this.state.isLoading}
              className="white-bg plum-text"
            >Sign In</Button>
          </div>
        </Form>
      </div>
    );
  }

  render() {
    return (
      <div className='login-container'>
        <div className='login-center-container'>
          <h3 className='inverse'>You must be signed in to generate any records.</h3>
          { this._renderForm()}
        </div>
      </div>
    );
  }
}

export const LoginScreen = LoginScreenComponent;
