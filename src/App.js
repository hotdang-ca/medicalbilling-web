import React, { Component } from 'react';

import { LoginScreen } from './screens/login';
import { TopRightBranding } from './components';

// TODO: react router goes here

class App extends Component {
  render() {
    return (
      <div>
        <TopRightBranding
          primaryText="Primacy Regent Inc."
          secondaryText="Medical Billing"
        />
        <LoginScreen
          onLoggedIn={(user) => {
            console.log('logged in. user: ', user);
          }}
        />
      </div>
    );
  }
}

export default App;
