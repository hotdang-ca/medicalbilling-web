import MomentLocaleUtils from "react-day-picker/lib/src/addons/MomentLocaleUtils";
import Utils from './index';

const BASE_URL = process.env.API_BASE || '/api';

const ENDPOINT_SIGN_IN = 'signin';
const ENDPOINT_USERS = 'users';
const ENDPOINT_CLINICS = 'clinics';
const ENDPOINT_DOCTORS = 'doctors';
const ENDPOINT_REPORTS = 'reports';
const ENDPOINT_WEEKS = 'weeks';

const handleApiError = (apiError) => {
  try {
    const error = new Error(apiError.message);
    error.code = apiError.code;
    console.log('error', apiError);
    throw error;
  } catch (e) {
    console.log('Tried to handle error, but failed. Error: ', e);
  }
};

const parsedResponseForErrors = (apiResponse) => {
  if (apiResponse.status === 403) {
    Utils.destroyJwtToken();
    return ({ error: { code: apiResponse.status, text: apiResponse.statusText }});
  }

  return apiResponse.json();
}

const throwIfUnauthorized = (parsedApiResponse) => {
  if (parsedApiResponse.error) {
    const err = new Error(parsedApiResponse.error.text);
    err.code = parsedApiResponse.error.code;
    throw err;
  }
}

export const ApiController = {
  signIn: (username, password) => {
    const URL = `${BASE_URL}/${ENDPOINT_SIGN_IN}`;
    const options = {
      method: 'post',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'content-type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      console.log('res', apiResponse);
      return apiResponse.json();
    })
    .then((parsedApiResult) => {
      return parsedApiResult;
    }).catch((err) => {
      console.log('api error', err);
      return { error: err };
    });
  },
  getDateRanges: (token) => {
    const URL = `${BASE_URL}/${ENDPOINT_WEEKS}`;
    const options = {
      method: 'get',
      headers: {
        'Authorization': `Bearer ${token}`,
        'user-agent': 'medicalbilling-web',
      },
    };

    return fetch(URL, options)
      .then((apiResponse) => {
        return parsedResponseForErrors(apiResponse);
      })
      .then((parsedApiResult) => {
        return parsedApiResult;
      })
      .catch(handleApiError);
  },

  getUser: (user, token) => {
    const URL = `${BASE_URL}/${ENDPOINT_USERS}/${user}`;
    const options = {
      method: 'get',
      headers: {
        'Authorization': `Bearer ${token}`,
        'user-agent': 'medicalbilling-web',
      },
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResult) => {
      return parsedApiResult;
    }).catch(handleApiError);
  },
  addUser: (username, password, firstName, lastName, role, location, token) => {
    const URL = `${BASE_URL}/${ENDPOINT_USERS}/`;

    const options = {
      method: 'post',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'content-type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        username,
        password,
        firstName,
        lastName,
        role,
        location,
      }),
    };

    // console.log('options', options);

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResult) => {
      return parsedApiResult;
    }).catch(handleApiError);

  },
  listUsers: (token) => {
    const URL = `${BASE_URL}/${ENDPOINT_USERS}/`;
    const options = {
      method: 'get',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Authorization': `Bearer ${token}`,
      },
    };


    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResponse) => {
      throwIfUnauthorized(parsedApiResponse);
      return parsedApiResponse;
    }).catch(handleApiError);
  },
  updateUser: (token, newUserObject) => {
    const URL = `${BASE_URL}/${ENDPOINT_USERS}/${newUserObject.username}`;

    const options = {
      method: 'PATCH',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(newUserObject),
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResult) => {
      return parsedApiResult;
    }).catch(handleApiError);
  },
  deleteUser: (username, token) => {
    const URL = `${BASE_URL}/${ENDPOINT_USERS}/${username}`;
    const options = {
      method: 'delete',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Authorization': `Bearer ${token}`,
      },
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResponse) => {
      throwIfUnauthorized(parsedApiResponse);
      return parsedApiResponse;
    }).catch(handleApiError);
  },

  listLocations: (token) => {
    const URL = `${BASE_URL}/${ENDPOINT_CLINICS}/`;
    const options = {
      method: 'get',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Authorization': `Bearer ${token}`,
      },
    };
    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResponse) => {
      throwIfUnauthorized(parsedApiResponse);
      return parsedApiResponse;
    }).catch(handleApiError);
  },
  addLocation: (name, token) => {
    const URL = `${BASE_URL}/${ENDPOINT_CLINICS}/`;

    const options = {
      method: 'post',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'content-type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        name,
      }),
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResult) => {
      return parsedApiResult;
    }).catch(handleApiError);
  },
  deleteLocation: (location, token) => {
    const URL = `${BASE_URL}/${ENDPOINT_CLINICS}/${location.id}`;
    const options = {
      method: 'delete',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Authorization': `Bearer ${token}`,
      },
    };
    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResponse) => {
      throwIfUnauthorized(parsedApiResponse);
      return parsedApiResponse;
    }).catch(handleApiError);
  },
  postPayrollReport: (token, newPayrollReport) => {
    const URL = `${BASE_URL}/${ENDPOINT_CLINICS}/reports`;
    const options = {
      method: 'post',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'content-type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(newPayrollReport),
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResponse) => {
      throwIfUnauthorized(parsedApiResponse);
      return parsedApiResponse;
    }).catch(handleApiError);
  },
  listPayrollReports: (token) => {
    const URL = `${BASE_URL}/${ENDPOINT_CLINICS}/reports`;
    const options = {
      method: 'get',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Authorization': `Bearer ${token}`,
      },
    };
    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResponse) => {
      throwIfUnauthorized(parsedApiResponse);
      return parsedApiResponse;
    }).catch(handleApiError);
  },

  listDoctors: (token) => {
    const URL = `${BASE_URL}/${ENDPOINT_DOCTORS}/`;
    const options = {
      method: 'get',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Authorization': `Bearer ${token}`,
      },
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResponse) => {
      throwIfUnauthorized(parsedApiResponse);
      return parsedApiResponse;
    }).catch(handleApiError);
  },
  getDoctorByEmail: (email, token) => {
    const URL = `${BASE_URL}/${ENDPOINT_DOCTORS}/byEmail/${email}`;
    const options = {
      method: 'get',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Authorization': `Bearer ${token}`,
      },
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResponse) => {
      throwIfUnauthorized(parsedApiResponse);
      return parsedApiResponse;
    }).catch(handleApiError);
  },
  addDoctor: (firstName, lastName, location, percentage, email, token) => {
    const URL = `${BASE_URL}/${ENDPOINT_DOCTORS}/`;
    const body = JSON.stringify({
      firstName,
      lastName,
      location,
      percentage,
      email,
    });

    const options = {
      method: 'post',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'content-type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body,
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResult) => {
      return parsedApiResult;
    }).catch(handleApiError);
  },
  updateDoctor: (token, existingDoctor) => {
    const URL = `${BASE_URL}/${ENDPOINT_DOCTORS}/${existingDoctor.id}`;

    const options = {
      method: 'PATCH',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(existingDoctor),
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResult) => {
      return parsedApiResult;
    }).catch(handleApiError);
  },
  deleteDoctor: (id, token) => {
    const URL = `${BASE_URL}/${ENDPOINT_DOCTORS}/${id}`;
    const options = {
      method: 'delete',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Authorization': `Bearer ${token}`,
      },
    };
    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResponse) => {
      throwIfUnauthorized(parsedApiResponse);
      return parsedApiResponse;
    }).catch(handleApiError);
  },
  listDoctorReports: (id, token) => {
    const URL = `${BASE_URL}/${ENDPOINT_DOCTORS}/${id}/reports`;
    const options = {
      method: 'get',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Authorization': `Bearer ${token}`,
      },
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResponse) => {
      throwIfUnauthorized(parsedApiResponse);
      return parsedApiResponse;
    }).catch(handleApiError);
  },
  updateDoctorReport: (id, token, updateObject) => {
    const URL = `${BASE_URL}/${ENDPOINT_DOCTORS}/${updateObject.id}/report`;

    const options = {
      method: 'PATCH',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(updateObject),
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResult) => {
      return parsedApiResult;
    }).catch(handleApiError);
  },
  postDoctorReport: (token, newDoctorReport) => {
    const URL = `${BASE_URL}/${ENDPOINT_DOCTORS}/reports`;
    const options = {
      method: 'post',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'content-type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(newDoctorReport),
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResponse) => {
      throwIfUnauthorized(parsedApiResponse);
      return parsedApiResponse;
    }).catch(handleApiError);
  },
  deleteDoctorReport: (token, doctorReportId) => {
    const URL = `${BASE_URL}/${ENDPOINT_DOCTORS}/reports/${doctorReportId}`;
    const options = {
      method: 'delete',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'content-type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResponse) => {
      throwIfUnauthorized(parsedApiResponse);
      return parsedApiResponse;
    }).catch(handleApiError);
  },

  resetDoctorPassword: (doctorId, token) => {
    const URL = `${BASE_URL}/${ENDPOINT_DOCTORS}/${doctorId}/password-reset`;
    const options = {
      method: 'post',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'content-type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    };
    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResponse) => {
      throwIfUnauthorized(parsedApiResponse);
      return parsedApiResponse;
    }).catch(handleApiError);
  },
  setNewDoctorPassword: (doctorId, newPassword) => {
    // no token required
    const URL = `${BASE_URL}/${ENDPOINT_DOCTORS}/${doctorId}/new-password`;
    const existingDoctor = {
      password: newPassword,
    };

    const options = {
      method: 'PATCH',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(existingDoctor),
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResult) => {
      return parsedApiResult;
    }).catch(handleApiError);
  },
  signinDoctor: (email, password) => {
    const URL = `${BASE_URL}/${ENDPOINT_DOCTORS}/${ENDPOINT_SIGN_IN}`;
    const options = {
      method: 'post',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'content-type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      console.log('res', apiResponse);
      return apiResponse.json();
    })
    .then((parsedApiResult) => {
      return parsedApiResult;
    }).catch((err) => {
      console.log('api error', err);
      return { error: err };
    });
  },
  updateClinicReport: (id, token, updateObject) => {
    const URL = `${BASE_URL}/${ENDPOINT_CLINICS}/${updateObject.id}/report`;

    const options = {
      method: 'PATCH',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(updateObject),
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResult) => {
      return parsedApiResult;
    }).catch(handleApiError);
  },
  deleteClinicReport: (token, clinicReportId) => {
    const URL = `${BASE_URL}/${ENDPOINT_CLINICS}/reports/${clinicReportId}`;
    const options = {
      method: 'delete',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'content-type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResponse) => {
      throwIfUnauthorized(parsedApiResponse);
      return parsedApiResponse;
    }).catch(handleApiError);
  },

  postReport: (token, report) => {
    const URL = `${BASE_URL}/${ENDPOINT_REPORTS}/`;
    const options = {
      method: 'post',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(report),
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResponse) => {
      throwIfUnauthorized(parsedApiResponse);
      return parsedApiResponse;
    }).catch(handleApiError);
  },
  editReport: (token, report) => {
    const { reportId } = report;
    const URL = `${BASE_URL}/${ENDPOINT_REPORTS}/${reportId}`;
    const body = JSON.stringify(report);

    const options = {
      method: 'PATCH',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body,
    };

    return fetch(URL, options)
      .then((apiResponse) => {
        console.log(apiResponse);
        return parsedResponseForErrors(apiResponse);
      }).then((parsedApiResponse) => {
        throwIfUnauthorized(parsedApiResponse);
        return parsedApiResponse;
      }).catch(handleApiError);
  },

  listReports: (token) => {
    const URL = `${BASE_URL}/${ENDPOINT_REPORTS}/`;
    const options = {
      method: 'get',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Authorization': `Bearer ${token}`,
      },
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResponse) => {
      throwIfUnauthorized(parsedApiResponse);
      return parsedApiResponse;
    }).catch(handleApiError);
  },
  updateReport: (id, token, updatedObject) => {
    const URL = `${BASE_URL}/${ENDPOINT_REPORTS}/${id}`;

    const options = {
      method: 'PATCH',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(updatedObject),
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResult) => {
      return parsedApiResult;
    }).catch(handleApiError);
  },

  email: (emailPayload, token) => {
    const URL = `${BASE_URL}/reports/email`;

    const options = {
      method: 'POST',
      mode: 'cors',
      headers: {
        'user-agent': 'medicalbilling-web',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(emailPayload),
    };

    return fetch(URL, options)
    .then((apiResponse) => {
      return parsedResponseForErrors(apiResponse);
    }).then((parsedApiResult) => {
      return parsedApiResult;
    }).catch(handleApiError);
  },
}
