import React, { Component } from 'react';
import { Switch, BrowserRouter as Router, Route } from 'react-router-dom';

import { LoginScreen, DashboardScreen } from './screens';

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
    if (!this.state.user) {
      props.history.push('/login');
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

  componentWillMount() {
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
