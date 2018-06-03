const BASE_URL = 'http://localhost:3000/api';

const ENDPOINT_SIGN_IN = 'signin';
const ENDPOINT_USERS = 'users';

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
    .then((res) => {
      return res.json();
    })
    .then((parsedApiResult) => {
      return parsedApiResult;
    }).catch((err) => {
      console.log('api error', err);
      return undefined;
    });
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
    .then((res) => {
      return res.json();
    }).then((parsedApiResult) => {
      return parsedApiResult;
    }).catch((err) => {
      console.log('api error', err);
      return undefined;
    });
  },
  addUser: (username, password, firstName, lastName, role, token) => {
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
      }),
    };

    // console.log('options', options);

    return fetch(URL, options)
    .then((res) => {
      return res.json();
    }).then((parsedApiResult) => {
      return parsedApiResult;
    }).catch((err) => {
      console.log('api error', err);
      return undefined;
    });

  },
  getAllUsers: (token) => {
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
      return apiResponse.json();
    }).then((parsedApiResponse) => {
      return parsedApiResponse;
    }).catch((apiError) => {
      return [];
    });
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
      return apiResponse.json();
    }).then((parsedApiResponse) => {
      return parsedApiResponse;
    }).catch((apiError) => {
      return undefined;
    });
  }
}
