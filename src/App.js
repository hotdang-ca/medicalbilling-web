import React, { Component } from 'react';
import { Switch, BrowserRouter as Router, Route, withRouter } from 'react-router-dom';

import { LoginScreen } from './screens/login';
import { TopRightBranding } from './components';

// TODO: react router goes here

class App extends Component {
  constructor(props) {
    super(props);

    this.state = {
      user: undefined,
    }
  }

  _renderDashboardRoute = (props) => {
    console.log('props, state', props, this.state);
    if (!this.state.user) {
      props.history.push('/login');
    }

    const { user } = this.state;

    return (
      <div>DASHBOARD { user && `for ${user.firstName}` }</div>
    );
  }

  _renderLoginRoute = (props) => {
    return (
      <LoginScreen
        {...props}
        handleLoggedIn={(user, token) => {
          this.setState({
            user,
          }, () => {
            props.history.push('/dashboard');
          });
          // save the token
          // console.log('jwt token', token);
        }}
      />
    );
  }

  render() {
    return (
      <div>
        <TopRightBranding
          primaryText="Primacy Regent Inc."
          secondaryText="Medical Billing"
        />
        <Router>
          <Switch>
            <Route
              exact
              path="/login"
              render={(props) => this._renderLoginRoute(props)}
            />
            <Route
              exact
              path="/dashboard"
              render={(props) => this._renderDashboardRoute(props)}
            />
          </Switch>
        </Router>
      </div>
    );
  }
}

export default App;
