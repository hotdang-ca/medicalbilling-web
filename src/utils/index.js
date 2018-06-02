module.exports = {
  storeJwtToken: (token) => {
    localStorage.setItem('token', token);
  },
  restoreJwtToken: () => {
    return localStorage.getItem('token');
  },
  parseJwtToken: (token) => {
    const base64token = token.split('.')[1];
    const base64 = base64token.replace('-', '+').replace('_', '/');
    return JSON.parse(window.atob(base64));
  },
  destroyJwtToken: () => {
    localStorage.removeItem('token');
    return;
  }
};
