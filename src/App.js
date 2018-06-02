import React, { Component } from 'react';
import { Redirect, Switch, BrowserRouter as Router, Route } from 'react-router-dom';

import { LoginScreen, DashboardScreen } from './screens';

import { TopRightBranding } from './components';
import Utils from './utils';

// TODO: react router goes here

class App extends Component {
  constructor(props) {
    super(props);

    this.state = {
      user: undefined,
    }
  }

  _renderNoMatch = (props) => {
    if (this.state.user) {
      return <Redirect {...props} to="/dashboard" />
    }

    return <Redirect {...props} to="/login" />
  }

  _renderDashboardRoute = (props) => {
    // console.log('this.state.user', this.state.user);

    if (!this.state.user || !Utils.restoreJwtToken() ) {
      return <Redirect to="/login" />
    }

    const { user } = this.state;
    return (
      <DashboardScreen
        {...props}
      />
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
        }}
      />
    );
  }

  _renderSignout = () => {
    Utils.destroyJwtToken();
    return <Redirect to="/" />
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
              path="/dashboard"
              render={(props) => this._renderDashboardRoute(props)}
            />

            <Route
              exact
              path="/logout"
              render={() => this._renderSignout() }
            />

            <Route
              render={() => this._renderNoMatch() }
            />
          </Switch>
        </Router>
      </div>
    );
  }
}

export default App;
