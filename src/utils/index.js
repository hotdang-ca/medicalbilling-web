module.exports = {
  storeJwtToken: (token) => {
    localStorage.setItem('token', token);
  },
  storeDoctorJwtToken: (token) => {
    localStorage.setItem('doctorToken', token);
  },
  restoreJwtToken: () => {
    return localStorage.getItem('token');
  },
  restoreDoctorJwtToken: () => {
    return localStorage.getItem('doctorToken');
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
