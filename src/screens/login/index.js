import React from 'react';
import { Loader, Input, Form, Button } from 'semantic-ui-react';

import './styles.css';

class LoginScreenComponent extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      isLoading: false,
      username: undefined,
      password: undefined,
    }
  }

  _handleLoginClicked = () => {
    this.setState({
      isLoading: true,
    });

    const { username, password } = this.state;
    // api controller login
    this.props.onLoggedIn();
  }

  _renderForm = () => {
    const { username, password, isLoading } = this.state;
    return (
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
