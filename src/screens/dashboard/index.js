import React from 'react';
import { Link } from 'react-router-dom';
import { Modal, Divider, Form, Input, Dropdown, Button, Message, List, Checkbox } from 'semantic-ui-react';

import './styles.css';
import { DateTime } from '../../components';

import Utils from '../../utils';
import { ApiController } from '../../utils/api';

import { NewReportScreen, AdminReportsScreen } from '../../screens';

class DashboardScreenComponent extends React.Component {
  constructor(props) {
    super(props)

    this.state = {
      currentAdminTask: undefined,
      isLoading: false,
      locations: [],

      isLocationsModalOpen: {},
      isPhysicianNameModalOpen: {},
      isPhysicianLocationsModalOpen: {},
      isPhysicianCommissionModalOpen: {},
      newUserLocations: undefined,
      newUsername: undefined,
      newUserPassword: undefined,
      newUserFirstName: undefined,
      newUserLastName: undefined,
      newUserRole: undefined,
      newUserLocation: undefined,
    };
  }

  componentWillMount() {
    this._fetchLocations();
  }

  _onNewUserClicked = async () => {
    const { newUsername, newUserPassword, newUserFirstName, newUserLastName, newUserRole, newUserLocation } = this.state;

    this.setState({
      errorMessage: undefined,
      isLoading: true,
    });

    try {
      const newUser = await ApiController.addUser(
        newUsername,
        newUserPassword,
        newUserFirstName,
        newUserLastName,
        newUserRole,
        newUserLocation,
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
        errorMessage = newUser ? newUser.message : 'Something went wrong.';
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
        newUserLocation: successMessage ? undefined : newUserLocation,
      });
    } catch (e) {
      // maybe clear some settings, too...
      if (e.code === 403) {
        window.alert("You've been signed out due to inactivity.");
        this.props.history.push('/login');
      }
    }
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

          <Dropdown
            value={this.state.newUserLocation}
            fluid
            selection
            placeholder="User Location"
            onChange={(e, v) => this.setState({ newUserLocation: v.value })}
            options={this.state.locations && this.state.locations.map((location) => {
              return ({
                value: location.id,
                text: location.name,
              });
            })
          }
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
            && this.state.newUserLocation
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
              style={{ border: '1px solid #efefef', padding: 8, margin: 8, display: 'flex', flexDirection: 'row', width: '100%', alignItems: 'flex-end', justifyContent: 'space-between' }}
              key={user.username}
            >
              <List.Content style={{ width: '100%' }}>
                <List.Header>{ user.firstName } { user.lastName }</List.Header>
                <span>
                  <strong>Username:</strong> {user.username },&nbsp;
                  <strong>Role:</strong> { user.role === 'admin' ? 'Administrator' : 'Staff' }
                  <br/>
                  <strong>Locations:</strong>
                  {
                    user.locations && user.locations.map((location) => {
                      const foundLocation = this.state.locations.find((eachLocation) => {
                        return eachLocation.id === location;
                      });
                      if (foundLocation) {
                        return foundLocation.name;
                      } else {
                        return 'UNKNOWN';
                      }
                    }).join(', ')
                  }
                </span>
              </List.Content>
              <div style={{ width: '50%', textAlign: 'right' }}>
                <Modal
                  onClose={() => {
                    this.setState({
                      isLocationsModalOpen: {
                        ...this.state.isLocationsModalOpen,
                        [user.username]: false,
                      },
                      newUserLocations: undefined,
                    }, () => {
                      this._fetchUsers();
                    });
                  }}
                  open={this.state.isLocationsModalOpen[user.username]}
                  trigger={
                    <Button
                      color="olive"
                      size="mini"
                      onClick={() => this.setState({
                        isLocationsModalOpen: {
                          ...this.state.isLocationsModalOpen,
                          [user.username]: true,
                        }, editingUser: user })}
                    >
                      Locations
                    </Button>
                  }
                >
                  <Modal.Header>Manage Locations for {this.state.editingUser && this.state.editingUser.firstName} {this.state.editingUser && this.state.editingUser.lastName}</Modal.Header>
                  <Modal.Content>
                    <h3>Locations</h3>

                    {
                      this.state.locations && this.state.locations.map((location) => {
                        return (
                          <div key={location.name}>
                            <Checkbox
                              label={location.name}
                              onChange={(e, { checked} ) => {
                                let newUserLocations;

                                if (typeof this.state.newUserLocations === 'undefined') {
                                  newUserLocations = this.state.editingUser ? this.state.editingUser.locations : [];
                                } else {
                                  newUserLocations = this.state.newUserLocations;
                                }

                                if (checked) {
                                  newUserLocations.push(location.id);
                                } else {
                                  newUserLocations = newUserLocations.filter(element => element !== location.id);
                                }

                                this.setState({
                                  newUserLocations,
                                });
                              }}
                              defaultChecked={
                                this.state.editingUser
                                  ? this.state.editingUser.locations.find((userLocation) => {
                                  return userLocation === location.id;
                                })
                                  : this.state.newUserLocations && this.state.newUserLocations.includes(location.id)
                              }
                            />
                          </div>
                        );
                      })
                    }

                    <Divider />
                    <Modal.Actions>
                      <Button
                        negative
                        onClick={() => {
                          this.setState({
                            isLocationsModalOpen: {
                              ...this.state.isLocationsModalOpen,
                              [user.username]: false,
                            },
                            newUserLocations: undefined,
                        }, () => {
                          this._fetchUsers();
                        });
                      }}
                      >
                        Cancel
                      </Button>

                      <Button
                        positive
                        labelPosition='right'
                        icon='checkmark'
                        loading={this.state.isLoading}
                        content='Save'
                        onClick={async () => {
                          const userObject = this.state.editingUser || {};
                          userObject.locations = this.state.newUserLocations || [];
                          this.setState({
                            isLoading: true,
                          });

                          try {
                            const result = await ApiController.updateUser(Utils.restoreJwtToken(), userObject);

                          this.setState({
                            isLoading: false,
                            isLocationsModalOpen: {
                              ...this.state.isLocationsModalOpen,
                              [user.username]: !result.success,
                            },
                            newUserLocations: undefined,
                            editingUser: undefined,
                          }, () => {
                            this._fetchUsers();
                          });
                          } catch (e) {
                            // maybe clear some settings, too...
                            if (e.code === 403) {
                              window.alert("You've been signed out due to inactivity.");
                              this.props.history.push('/login');
                            }
                          }
                        }}
                      />
                    </Modal.Actions>
                  </Modal.Content>
                </Modal>

                {/* <Button
                  color="olive"
                  size="mini"
                >
                  Change<br/>Password
                </Button> */}
                <Button
                  size="mini"
                  negative
                  onClick={async () => {
                    this.setState({ isLoading: true });
                    try {
                      await ApiController.deleteUser(user.username, Utils.restoreJwtToken());
                      this._fetchUsers();
                    } catch (e) {
                      // maybe clear some settings, too...
                      if (e.code === 403) {
                        window.alert("You've been signed out due to inactivity.");
                        this.props.history.push('/login');
                      }
                    }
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
  }

  _onNewLocationClicked = async () => {
    const { newClinicName } = this.state;

    this.setState({
      errorMessage: undefined,
      isLoading: true,
    });

    try {
      const newClinic = await ApiController.addLocation(
        newClinicName,
        Utils.restoreJwtToken(),
      );

      let errorMessage = undefined;
      let successMessage = undefined;
      if (newClinic && newClinic.success) {
        successMessage = `Successfully created ${newClinic.clinic.name}`;
        this.newClinicNameInput.inputRef.value = '';
      } else {
        errorMessage = newClinic ? newClinic.message : 'Something went wrong.';
      }

      this.setState({
        errorMessage,
        successMessage,
        isLoading: false,

        newClinicName: successMessage ? undefined : newClinicName,
      });
    } catch (e) {
      // maybe clear some settings, too...
      if (e.code === 403) {
        window.alert("You've been signed out due to inactivity.");
        this.props.history.push('/login');
      }
    }
  }

  _onNewPhysicianClicked = async () => {
    const { newPhysicianFirstName, newPhysicianLastName, newPhysicianLocation, newPhysicianPercentage, newPhysicianEmail } = this.state;

    this.setState({
      errorMessage: undefined,
      isLoading: true,
    });

    try {
      const newPhysician = await ApiController.addDoctor(
        newPhysicianFirstName,
        newPhysicianLastName,
        newPhysicianLocation,
        newPhysicianPercentage,
        newPhysicianEmail,
        Utils.restoreJwtToken(),
      );

      let errorMessage = undefined;
      let successMessage = undefined;
      if (newPhysician && newPhysician.success) {
        successMessage = `Successfully created ${newPhysician.doctor.firstName ? newPhysician.doctor.firstName : ''} ${newPhysician.doctor.lastName}`;

        this.newDoctorFirstnameInput.inputRef.value = '';
        this.newDoctorLastnameInput.inputRef.value = '';
        this.newDoctorPercentage.inputRef.value = '';
        this.newDoctorEmailInput.inputRef.value = '';

      } else {
        errorMessage = newPhysician ? newPhysician.message : 'Something went wrong.';
      }

      this.setState({
        errorMessage,
        successMessage,
        isLoading: false,

        newPhysicianFirstName: successMessage ? undefined : newPhysicianFirstName,
        newPhysicianLastName: successMessage ? undefined : newPhysicianLastName,
        newPhysicianLocation: successMessage ? undefined : newPhysicianLocation,
        newPhysicianPercentage: successMessage ? undefined : newPhysicianPercentage,
        newPhysicianEmail: successMessage ? undefined : newPhysicianEmail,
      });
    } catch (e) {
      // maybe clear some settings, too...
      if (e.code === 403) {
        window.alert("You've been signed out due to inactivity.");
        this.props.history.push('/login');
      }
    }
  }

  _renderAddPhysicianForm = () => {
    return (
      <div>
        <h3>Add Physician</h3>
        {
          (this.state.errorMessage || this.state.successMessage) &&
          <Message
            negative={!!this.state.errorMessage}
            positive={!!this.state.successMessage}
            header='Add Physician'
            content={this.state.errorMessage || this.state.successMessage}
          />
        }
        <Form>
          <Input
            fluid
            ref={(elem) => this.newDoctorFirstnameInput = elem }
            placeholder="First name"
            onChange={(e, v) => this.setState({ newPhysicianFirstName: v.value })}
          />

          <Input
            fluid
            ref={(elem) => this.newDoctorLastnameInput = elem }
            onChange={(e, v) => this.setState({ newPhysicianLastName: v.value })}
            placeholder="Last name"
          />

          <Input
            fluid
            type="email"
            ref={(elem) => this.newDoctorEmailInput = elem }
            onChange={(e, v) => this.setState({ newPhysicianEmail: v.value })}
            placeholder="Email Address"
          />

          <br />

          <Dropdown
            value={this.state.newPhysicianLocation}
            fluid
            selection
            placeholder="Location"
            onChange={(e, v) => this.setState({ newPhysicianLocation: v.value })}
            options={this.state.locations && this.state.locations.map((location) => {
                return ({
                  value: location.id,
                  text: location.name,
                });
              })
            }
          /><br/>

          <Input
            fluid
            ref={(elem) => this.newDoctorPercentage = elem }
            placeholder="% Commission"
            onChange={(e, v) => this.setState({ newPhysicianPercentage: v.value })}
          />

        </Form>
        <br />
        <Button
          loading={this.state.isLoading}
          primary
          fluid
          onClick={() => this._onNewPhysicianClicked()}
          disabled={!(
            this.state.newPhysicianLastName
            && this.state.newPhysicianLocation
          )}
        >
          Add Physician {this.state.newPhysicianFirstName}&nbsp;{this.state.newPhysicianLastName}
        </Button>
      </div>
    )
  }

  _renderEditPhysicianForm = () => {
    const { doctors, filteredDoctors } = this.state;

    const docList = filteredDoctors || doctors;

    return (
      <List
        style={{ paddingLeft: 16, paddingRight: 16, border: '0px solid #000', maxHeight: '70vh', overflowY: 'scroll', }}
      >
        <Input
          icon='search' 
          placeholder="Filter..."
          onChange={(e, v) => {
            this.setState({
              filteredDoctors: v.value === ''
                ? null
                : doctors.filter((doc) => doc.firstName.toLowerCase().includes(v.value.toLowerCase()) || doc.lastName.toLowerCase().includes(v.value.toLowerCase()))
            })
          }}
        />

        {
          docList && docList.map((doctor) => {
            const key = `${doctor.firstName}_${doctor.lastName}_${doctor.id}`;

            return (
              <List.Item
                style={{ border: '1px solid #efefef', padding: 8, margin: 8, display: 'flex', flexDirection: 'row', width: '100%', alignItems: 'flex-end', justifyContent: 'space-between' }}
                key={key}
              >
                <List.Content style={{ width: '100%' }}>
                  <List.Header>
                    { doctor.firstName } { doctor.lastName }
                    { doctor.email &&
                      <span>&nbsp;
                        (<a
                          href={`mailto:${doctor.email}`}
                        >{ doctor.email }</a>
                        )
                      </span> }
                  </List.Header>
                  <span>
                    <strong>Location: </strong>
                    {
                      doctor.locations.map((location) => {
                        const { locations } = this.state;
                        const foundLocation = locations.find((eachLocation) => {
                          return eachLocation.id === location;
                        });

                        if (foundLocation) {
                          return foundLocation.name;
                        } else {
                          console.log(`Doctor Location ${location} does not exist in full list of locations.`);
                          return 'UNKNOWN';
                        }
                      }).join(', ')
                      // todo: when more than one location is set... how should this look?
                    }
                  </span>
                  <br/>
                  {
                    doctor.percentage &&
                      <span>
                        <strong>Commission:</strong>
                        <Modal
                          onClose={() => {}}
                          open={this.state.isPhysicianCommissionModalOpen[key]}
                          trigger={
                            <Button
                              color="blue"
                              size="mini"
                              onClick={() => {
                                this.setState({
                                  isPhysicianCommissionModalOpen: {
                                    ...this.state.isPhysicianCommissionModalOpen,
                                    [key]: true,
                                  },
                                  editingDoctor: doctor
                                });
                              }}
                            >{ doctor.percentage }%</Button>
                          }
                        >
                          <Modal.Header>{doctor.firstName} {doctor.lastName} Commission Percentage</Modal.Header>
                          <Modal.Content>
                            <h3>Commission</h3>
                            <input
                              type="number"
                              value={this.state.editingDoctor && this.state.editingDoctor.percentage}
                              onChange={(e) => {
                                this.setState({
                                  editingDoctor: {
                                    ...this.state.editingDoctor,
                                    percentage: e.target.value,
                                  }
                                });
                              }}
                            ></input>
                          </Modal.Content>
                          <Divider />
                          <Modal.Actions>
                            <Button
                              negative
                              onClick={() => {
                                this.setState({
                                  isPhysicianCommissionModalOpen: {
                                    ...this.state.isPhysicianCommissionModalOpen,
                                    [key]: false,
                                  },
                                  editingDoctor: undefined,
                                }, () => {
                                  this._fetchPhysicians();
                                });
                              }}
                            >
                            Cancel
                          </Button>

                            <Button
                              positive
                              labelPosition='right'
                              icon='checkmark'
                              loading={this.state.isLoading}
                              content='Save'
                              onClick={async () => {
                                this.setState({
                                  isLoading: true,
                                });

                                const doctorObject = this.state.editingDoctor;

                                try {
                                  const result = await ApiController.updateDoctor(Utils.restoreJwtToken(), doctorObject);

                                  this.setState({
                                    isLoading: false,
                                    isPhysicianCommissionModalOpen: {
                                      ...this.state.isPhysicianCommissionModalOpen,
                                      [key]: !result.success,
                                    },
                                    editingDoctor: undefined,
                                  }, () => {
                                    this._fetchPhysicians();
                                  });
                                } catch (e) {
                                  // maybe clear some settings, too...
                                  if (e.code === 403) {
                                    window.alert("You've been signed out due to inactivity.");
                                    this.props.history.push('/login');
                                  }
                                }
                              }}
                            />
                        </Modal.Actions>
                      </Modal>
                      </span>
                  }
                </List.Content>
                <div style={{ width: '100%', textAlign: 'right' }}>
                  <Modal
                   onClose={() => {
                     this.setState({
                      isPhysicianNameModalOpen: false,
                      editingDoctor: undefined,
                      editDoctorFirstName: undefined,
                      editDoctorLastName: undefined,
                     }, () => {
                      this._fetchPhysicians();
                     });
                   }}
                  open={this.state.isPhysicianNameModalOpen[key]}
                  trigger={
                    <Button
                      color="blue"
                      size="mini"
                      onClick={() => {
                        this.setState({
                          isPhysicianNameModalOpen: {
                            ...this.state.isPhysicianNameModalOpen,
                            [key]: true,
                          },
                          editingDoctor: doctor,
                        });
                      }}
                    >Edit Name</Button>
                  }
                  >
                    <Modal.Header>Edit Physician: {this.state.editingDoctor && this.state.editingDoctor.firstName} {this.state.editingDoctor && this.state.editingDoctor.lastName}</Modal.Header>
                    <Modal.Content>

                      <Input
                        fluid
                        placeholder="Title &amp; First Name"
                        value={this.state.editingDoctor && this.state.editingDoctor.firstName}
                        onChange={(e, v) => {
                          const { value: firstName } = v;
                          this.setState({
                            editingDoctor: {
                              ...this.state.editingDoctor,
                              firstName,
                            },
                          });
                        }}
                      />

                      <Input
                        fluid
                        value={this.state.editingDoctor && this.state.editingDoctor.lastName}
                        placeholder="Surname"
                        onChange={(e, v) => {
                          const { value: lastName } = v;

                          this.setState({
                            editingDoctor: {
                              ...this.state.editingDoctor,
                              lastName,
                            },
                          });
                        }}
                      />

                      <Input
                        fluid
                        type="email"
                        value={this.state.editingDoctor && this.state.editingDoctor.email}
                        placeholder="Email Address"
                        onChange={(e, v) => {
                          const { value: email } = v;

                          this.setState({
                            editingDoctor: {
                              ...this.state.editingDoctor,
                              email,
                            },
                          });
                        }}
                      />

                      <Divider />
                      <Modal.Actions>
                        <Button
                          negative
                          onClick={() => {
                            this.setState({
                              isPhysicianNameModalOpen: {
                                ...this.state.isPhysicianNameModalOpen,
                                [key]: false,
                              },
                              editingDoctor: undefined,
                            }, () => {
                              this._fetchPhysicians();
                            });
                          }}
                        >
                          Cancel
                        </Button>

                        <Button
                          positive
                          labelPosition='right'
                          icon='checkmark'
                          loading={this.state.isLoading}
                          content='Save'
                          onClick={async () => {
                            //
                            const doctorObject = this.state.editingDoctor || {};

                            this.setState({
                              isLoading: true,
                            });

                            try {
                              const result = await ApiController.updateDoctor(Utils.restoreJwtToken(), doctorObject);

                              this.setState({
                                isLoading: false,
                                isPhysicianNameModalOpen: {
                                  ...this.state.isPhysicianNameModalOpen,
                                  [key]: !result.success,
                                },
                                newUserLocations: undefined,
                                editingDoctor: undefined,
                              }, () => {
                                this._fetchPhysicians();
                              });
                            } catch (e) {
                              // maybe clear some settings, too...
                              if (e.code === 403) {
                                window.alert("You've been signed out due to inactivity.");
                                this.props.history.push('/login');
                              }
                            }
                          }}
                        >Edit Name</Button>
                      </Modal.Actions>
                    </Modal.Content>
                  </Modal>

                  <Modal
                    onClose={() => {
                      this.setState({
                        isPhysicianLocationsModalOpen: false,
                        editingDoctor: undefined,
                        newUserLocations: undefined,
                      }, () => {
                        this._fetchPhysicians();
                      });
                    }}
                    open={this.state.isPhysicianLocationsModalOpen[key]}
                    trigger={
                      <Button
                        color="olive"
                        size="mini"
                        onClick={() => {
                          this.setState({
                            isPhysicianLocationsModalOpen: {
                              ...this.state.isPhysicianLocationsModalOpen,
                              [key]: true,
                            },
                            editingDoctor: doctor
                          });
                        }}
                      >
                        Locations
                      </Button>
                    }
                  >
                    <Modal.Header>Manage Locations for {this.state.editingDoctor && this.state.editingDoctor.firstName} {this.state.editingDoctor && this.state.editingDoctor.lastName}</Modal.Header>
                    <Modal.Content>
                      <h3>Locations</h3>

                      {
                        this.state.locations.map((location) => {
                          return (
                            <div key={location.name}>
                              <Checkbox
                                label={location.name}
                                onChange={(e, { checked} ) => {
                                  let newUserLocations;

                                  if (typeof this.state.newUserLocations === 'undefined') {
                                    newUserLocations = this.state.editingDoctor ? this.state.editingDoctor.locations : [];
                                  } else {
                                    newUserLocations = this.state.newUserLocations;
                                  }

                                  if (checked) {
                                    newUserLocations.push(location.id);
                                  } else {
                                    newUserLocations = newUserLocations.filter(element => element !== location.id);
                                  }

                                  this.setState({
                                    newUserLocations,
                                  });
                                }}
                                defaultChecked={
                                  this.state.editingDoctor
                                    ? this.state.editingDoctor.locations.find((userLocation) => {
                                    return userLocation === location.id;
                                  })
                                    : this.state.newUserLocations && this.state.newUserLocations.includes(location.id)
                                }
                              />
                            </div>
                          );
                        })
                      }

                      <Divider />
                      <Modal.Actions>
                        <Button
                          negative
                          onClick={() => {
                            this.setState({
                              isPhysicianLocationsModalOpen: {
                                ...this.state.isPhysicianLocationsModalOpen,
                                [key]: false,
                              },
                              editingDoctor: undefined,
                              newUserLocations: undefined,
                            }, () => {
                              this._fetchPhysicians();
                            });
                          }}
                        >
                          Cancel
                        </Button>

                        <Button
                          positive
                          labelPosition='right'
                          icon='checkmark'
                          loading={this.state.isLoading}
                          content='Save'
                          onClick={async () => {
                            const doctorObject = this.state.editingDoctor || {};
                            doctorObject.locations = this.state.newUserLocations || [];

                            this.setState({
                              isLoading: true,
                            });

                            try {
                              const result = await ApiController.updateDoctor(Utils.restoreJwtToken(), doctorObject);

                              this.setState({
                                isLoading: false,
                                isPhysicianLocationsModalOpen: {
                                  ...this.state.isPhysicianLocationsModalOpen,
                                  [key]: !result.success,
                                },
                                newUserLocations: undefined,
                                editingDoctor: undefined,
                              }, () => {
                                this._fetchPhysicians();
                              });
                            } catch (e) {
                              // maybe clear some settings, too...
                              if (e.code === 403) {
                                window.alert("You've been signed out due to inactivity.");
                                this.props.history.push('/login');
                              }
                            }
                          }}
                        />
                      </Modal.Actions>
                    </Modal.Content>
                  </Modal>

                  {
                    doctor.email &&
                    <Button
                      size="mini"
                      color="orange"
                      loading={this.state.isResettingDoctorPassword}
                      onClick={async () => {
                        this.setState({
                          isResettingDoctorPassword: true,
                        });

                        await ApiController.resetDoctorPassword(doctor.id, Utils.restoreJwtToken());
                        this._fetchPhysicians();

                        this.setState({
                          isResettingDoctorPassword: false,
                        }, () => {
                          window.alert(`${doctor.firstName} ${doctor.lastName}'s password has been reset, and they have been notified via email.`);
                        });
                      }}
                    >Reset Password</Button>
                  }
                  <Button
                    size="mini"
                    negative
                    onClick={async () => {
                      this.setState({ isLoading: true });
                      try {
                        await ApiController.deleteDoctor(doctor.id, Utils.restoreJwtToken());
                        this._fetchPhysicians();
                      } catch (e) {
                        // maybe clear some settings, too...
                        if (e.code === 403) {
                          window.alert("You've been signed out due to inactivity.");
                          this.props.history.push('/login');
                        }
                      }
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </List.Item>
            );
          })
        }
      </List>
    );
  }

  _renderAddLocationForm = () => {
    return (
      <div>
        <h3>Add Clinic</h3>
        {
          (this.state.errorMessage || this.state.successMessage) &&
          <Message
            negative={!!this.state.errorMessage}
            positive={!!this.state.successMessage}
            header='Add Clinic'
            content={this.state.errorMessage || this.state.successMessage}
          />
        }
        <Form>
          <Input
            fluid
            ref={(elem) => this.newClinicNameInput = elem }
            placeholder="Clinic Name"
            onChange={(e, v) => this.setState({ newClinicName: v.value })}
          />
        </Form>
        <br />
        <Button
          loading={this.state.isLoading}
          primary
          fluid
          onClick={() => this._onNewLocationClicked()}
          disabled={!(
            this.state.newClinicName
          )}
        >
          Add Clinc {this.state.newClinicName}
        </Button>
      </div>
    )
  }

  _renderEditLocationForm = () => {
    const { locations } = this.state;
    return (
      <List
        style={{ paddingLeft: 16, paddingRight: 16, border: '0px solid #000', maxHeight: '70vh', overflowY: 'scroll', }}
      >
      {
        locations && locations.map((location) => (
          <List.Item
            style={{ border: '1px solid #efefef', padding: 8, margin: 8, display: 'flex', flexDirection: 'row', width: '100%', alignItems: 'flex-end', justifyContent: 'space-between' }}
            key={location.id}
          >
            <List.Content style={{ width: '100%' }}>
              <List.Header>{ location.name }</List.Header>
            </List.Content>
            <div style={{ width: '50%', textAlign: 'right' }}>

              <Button
                size="mini"
                negative
                onClick={async () => {
                  this.setState({ isLoading: true });
                  try {
                    await ApiController.deleteLocation(location, Utils.restoreJwtToken());
                    this._fetchLocations();
                  } catch (e) {
                    // maybe clear some settings, too...
                    if (e.code === 403) {
                      window.alert("You've been signed out due to inactivity.");
                      this.props.history.push('/login');
                    }
                  }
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
  }

  _fetchLocations = async () => {
    this.setState({
      isLoading: true,
    });

    try {
      const locationResponse = await ApiController.listLocations(Utils.restoreJwtToken());
      this.setState({
        isLoading: false,
        locations: locationResponse.clinics,
      });
    } catch (e) {
      const message = `${e.code}: ${e.message}`;
      if (e.code === 403) {
        if (e.code === 403) {
          window.alert("You've been signed out due to inactivity.");
          this.props.history.push('/login');
        }
      } else {
        alert(`Error: ${message}`);
      }
    }
  }

  _fetchUsers = async () => {
    this.setState({
      isLoading: true,
    });

    try {
      const userResponse = await ApiController.listUsers(Utils.restoreJwtToken());
      this.setState({
        isLoading: false,
        users: userResponse.users,
      });
    } catch (e) {
      // maybe clear some settings, too...
      if (e.code === 403) {
        window.alert("You've been signed out due to inactivity.");
        this.props.history.push('/login');
      }
    }
  }

  _fetchPhysicians = async () => {
    this.setState({
      isLoading: true,
    });

    try {
      const doctorResponse = await ApiController.listDoctors(Utils.restoreJwtToken());

      this.setState({
        isLoading: false,
        doctors: doctorResponse.doctors,
      });
    } catch (e) {
      // maybe clear some settings, too...
      if (e.code === 403) {
        window.alert("You've been signed out due to inactivity.");
        this.props.history.push('/login');
      }
    }
  }

  _renderCurrentAdminTask = () => {
    const { currentAdminTask } = this.state;

    switch (currentAdminTask) {
      case 'add-user':
        return this._renderAddUserForm();
      case 'edit-user':
        return this._renderEditUserForm();
      case 'add-doctor':
        return this._renderAddPhysicianForm();
      case 'edit-doctor':
        return this._renderEditPhysicianForm();
      case 'add-location':
        return this._renderAddLocationForm();
      case 'edit-location':
        return this._renderEditLocationForm();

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
                  onClick={() => {
                    this._fetchLocations();
                    this.setState({ currentAdminTask: 'add-user' })
                  }}
                >
                  Add User
                </li>
                <li
                  className={currentAdminTask === 'edit-user' ? 'current-task' : null}
                  onClick={async () => {
                    this._fetchUsers();
                    this._fetchLocations();
                    this.setState({ currentAdminTask: 'edit-user' })}
                  }
                >
                  Manage Users
                </li>
                <li
                  className={currentAdminTask === 'add-doctor' ? 'current-task' : null}
                  onClick={() => {
                    this._fetchPhysicians();
                    this._fetchLocations();
                    this.setState({ currentAdminTask: 'add-doctor' })
                  }}
                >
                  Add Physician
                </li>

                <li
                  className={currentAdminTask === 'edit-doctor' ? 'current-task' : null}
                  onClick={() => {
                    this._fetchPhysicians();
                    this._fetchLocations();
                    this.setState({ currentAdminTask: 'edit-doctor' })}
                  }
                >
                  Manage Physician
                </li>

                <li
                  className={currentAdminTask === 'add-location' ? 'current-task' : null}
                  onClick={() => {
                    this.setState({ currentAdminTask: 'add-location' })
                  }}
                >
                  Add Location
                </li>

                <li
                  className={currentAdminTask === 'edit-location' ? 'current-task' : null}
                  onClick={() => {
                    this._fetchLocations();
                    this.setState({ currentAdminTask: 'edit-location' })}
                  }
                >
                  Manage Locations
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
          <AdminReportsScreen
            user={this.props.user}
            locations={this.state.locations}
            history={this.props.history}
          />
        );

      case '/dashboard/new-report':
        return (
          <NewReportScreen
            user={this.props.user}
            locations={this.state.locations}
            history={this.props.history}
          />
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
    let options = [
      {
        title: 'Generate New Clinic Report',
        path: '/dashboard/new-report',
      },
      {
        title: 'View Historical Reports',
        path: '/dashboard/reports',
      },
      {
        title: 'Sign Out',
        path: '/logout',
      }
    ];

    if (this.props.user && this.props.user.role === 'admin') {
      // replace with these options.
      options = [ // TODO: consider maybe appending the options?!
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
    }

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
