import React from 'react';
import { Link } from 'react-router-dom';
import { Form, Input, Image, Dropdown, Button, Message, List } from 'semantic-ui-react';

import './styles.css';
import { DateTime } from '../../components';

import Utils from '../../utils';
import { ApiController } from '../../utils/api';

class DashboardScreenComponent extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      currentAdminTask: undefined,
      isLoading: false,

      newUsername: undefined,
      newUserPassword: undefined,
      newUserFirstName: undefined,
      newUserLastName: undefined,
      newUserRole: undefined,
    };

  }

  _onNewUserClicked = async () => {
    const { newUsername, newUserPassword, newUserFirstName, newUserLastName, newUserRole } = this.state;

    this.setState({
      errorMessage: undefined,
      isLoading: true,
    });

    const newUser = await ApiController.addUser(
      newUsername,
      newUserPassword,
      newUserFirstName,
      newUserLastName,
      newUserRole,
      Utils.restoreJwtToken(),
    );


    let errorMessage = undefined;
    let successMessage = undefined;
    if (newUser && newUser.success) {
      successMessage = `Successfully created ${newUser.user.username}`;

      this.newUsernameInput.inputRef.value = '';
      this.newPasswordInput.inputRef.value = '';
      this.newFirstnameInput.inputRef.value = '';
      this.newLastnameInput.inputRef.value = '';
    } else {
      errorMessage = newUser && newUser.message || 'Something went wrong.';
    }



    this.setState({
      errorMessage,
      successMessage,
      isLoading: false,

      newUsername: successMessage ? undefined : newUsername,
      newUserPassword: successMessage ? undefined : newUserPassword,
      newUserFirstName: successMessage ? undefined : newUserFirstName,
      newUserLastName: successMessage ? undefined : newUserLastName,
      newUserRole: successMessage ? undefined : newUserRole,
    });
  }

  _renderAddUserForm = () => {
    return (
      <div>
        <h3>Add User</h3>
        {
          (this.state.errorMessage || this.state.successMessage) &&
          <Message
            negative={!!this.state.errorMessage}
            positive={!!this.state.successMessage}
            header='Add user'
            content={this.state.errorMessage || this.state.successMessage}
          />
        }
        <Form>
          <Input
            fluid
            placeholder="Username"
            ref={(elem) => this.newUsernameInput = elem }
            onChange={(e, v) => this.setState({ newUsername: v.value })}
            autoCorrect="new-username"
          />
          <Input
            fluid
            ref={(elem) => this.newPasswordInput = elem }
            placeholder="Password"
            type="password"
            autoCorrect="new-password"
            onChange={(e, v) => this.setState({ newUserPassword: v.value })}
          />

          <br />

          <Input
            fluid
            ref={(elem) => this.newFirstnameInput = elem }
            placeholder="First name"
            onChange={(e, v) => this.setState({ newUserFirstName: v.value })}
          />

          <Input
            fluid
            ref={(elem) => this.newLastnameInput = elem }
            onChange={(e, v) => this.setState({ newUserLastName: v.value })}
            placeholder="Last name"
          />

          <br />

          <Dropdown
            value={this.state.newUserRole}
            fluid
            selection
            placeholder="User Role"
            onChange={(e, v) => this.setState({ newUserRole: v.value })}
            options={[{ text: 'Administrator', value: 'admin' }, { text: 'Regular User', value: 'staff' }]}
          />
        </Form>
        <br />
        <Button
          loading={this.state.isLoading}
          primary
          fluid
          onClick={() => this._onNewUserClicked()}
          disabled={!(
            this.state.newUsername
            && this.state.newUserPassword
            && this.state.newUserFirstName
            && this.state.newUserLastName
            && this.state.newUserRole
          )}
        >
          Add user {this.state.newUsername}
        </Button>
      </div>
    )
  }

  _renderEditUserForm = () => {
    const { users } = this.state;
    return (
      <List
        style={{ paddingLeft: 16, paddingRight: 16, border: '0px solid #000' }}
      >
        {
          users && users.map((user) => (
            <List.Item
              style={{ display: 'flex', flexDirection: 'row', width: '100%', alignItems: 'flex-end', justifyContent: 'space-between' }}
              key={user.username}
            >
              <List.Content style={{ width: '100%' }}>
                <List.Header>{ user.firstName } { user.lastName }</List.Header>
                <span>
                  <strong>Username:</strong> {user.username },&nbsp;
                  <strong>Role:</strong> { user.role === 'admin' ? 'Administrator' : 'Staff' }
                </span>
              </List.Content>
              <div style={{ width: '50%', textAlign: 'right' }}>
                <Button
                  color="olive"
                  size="mini"
                >
                  Change<br/>Password
                </Button>
                <Button
                  size="mini"
                  negative
                  onClick={async () => {
                    this.setState({ isLoading: true });
                    await ApiController.deleteUser(user.username, Utils.restoreJwtToken());
                    this._fetchUsers();
                  }}
                >
                  Delete
                </Button>
              </div>
            </List.Item>
          ))
        }
      </List>
    );

    return (<div>Users: { this.state.users && this.state.users.length}</div>);
  }

  _fetchUsers = async () => {
    this.setState({
      isLoading: true,
    });

    const userResponse = await ApiController.getAllUsers(Utils.restoreJwtToken());
    this.setState({
      isLoading: false,
      users: userResponse.users,
    }, () => {
      console.log('Fetching users complete');
    });

    // const usersListJsx =
    // )) || <div />;
  }
  _renderCurrentAdminTask = () => {
    const { currentAdminTask } = this.state;

    switch (currentAdminTask) {
      case 'add-user':
        return this._renderAddUserForm();
      case 'edit-user':
        return this._renderEditUserForm();
      case 'add-doctor':
        return <div>Add Physician</div>;
      case 'remove-doctor':
        return <div>Remove Physician</div>;
      default:
        return <div>Select a task above</div>;
    }
  }

  _renderDashboardTask = () => {
    const { location } = this.props;
    const { currentAdminTask } = this.state;

    if (!location || !location.pathname) {
      return null;
    }

    switch (location.pathname) {
      case '/dashboard':
        return (
          <div>
            <DateTime />
            <p className="dashboard-hint">Choose a task from the left</p>
          </div>
        );
      case '/dashboard/admin/tasks':
        return (
          <div className="dashboard-admin">
            <div className="dashboard-sublinks">
              <ul>
                <li
                  className={currentAdminTask === 'add-user' ? 'current-task' : null}
                  onClick={() => this.setState({ currentAdminTask: 'add-user' })}
                >
                  Add User
                </li>
                <li
                  className={currentAdminTask === 'edit-user' ? 'current-task' : null}
                  onClick={async () => {
                    this._fetchUsers();
                    this.setState({ currentAdminTask: 'edit-user' })}
                  }
                >
                  Manage Users
                </li>
                <li
                  className={currentAdminTask === 'add-doctor' ? 'current-task' : null}
                  onClick={() => this.setState({ currentAdminTask: 'add-doctor' })}
                >
                  Add Physician
                </li>
                <li
                  className={currentAdminTask === 'remove-doctor' ? 'current-task' : null}
                  onClick={() => this.setState({ currentAdminTask: 'remove-doctor' })}
                >
                  Remove Physician
                </li>
              </ul>
            </div>
            {
              this._renderCurrentAdminTask()
            }
          </div>
        );

      case '/dashboard/admin/reports':
        return (
          <div>
            Admin Reports
          </div>
        );

      default:
        return (
          <div>
            What?!?
          </div>
        );
    }
  }

  _renderSidebarOptions = () => {
    const options = [
      {
        title: 'Generate New Clinic Report',
        path: '/dashboard/new-report',
      },
      {
        title: 'View Historical Reports',
        path: '/dashboard/reports',
      },
      {
        title: 'View Administrative Reports',
        path: '/dashboard/admin/reports',
      },
      {
        title: 'View Administrative Tasks',
        path: '/dashboard/admin/tasks',
      },
      {
        title: 'Sign Out',
        path: '/logout',
      }
    ];

    return options.map((option, idx) => {
      return (
        <Link
          key={option.path}
          to={option.path}
        >
          <div
            className="dashboard-links"
            role="button"
            tabIndex={idx + 1}
          >
            { option.title }
          </div>
        </Link>
      )
    });
  }

  render() {
    return (
      <div className="dashboard-container">
        <div className="dashboard-sidebar">
          { this._renderSidebarOptions() }
        </div>

        <div className="dashboard-content">
          { this._renderDashboardTask() }
        </div>
      </div>
    );
  }
}

export const DashboardScreen = DashboardScreenComponent;
