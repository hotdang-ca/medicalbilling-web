const BASE_URL = 'http://localhost:3000/api';

const ENDPOINT_SIGN_IN = 'signin';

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
}
