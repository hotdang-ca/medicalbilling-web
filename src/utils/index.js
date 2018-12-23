module.exports = {
  storeJwtToken: (token, isDoctor) => {
    localStorage.setItem(isDoctor ? 'doctorToken' : 'token', token);
  },
  restoreJwtToken: (isDoctor) => {
    return localStorage.getItem(isDoctor ? 'doctorToken' : 'token');
  },
  parseJwtToken: (token) => {
    const base64token = token.split('.')[1];
    const base64 = base64token.replace('-', '+').replace('_', '/');
    return JSON.parse(window.atob(base64));
  },
  destroyJwtToken: (isDoctor) => {
    localStorage.removeItem(isDoctor ? 'doctorToken' : 'token');
    return;
  }
};
