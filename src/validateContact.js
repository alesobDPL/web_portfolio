const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Returns one error code per invalid field: 'required' or 'invalid'. An empty object means valid.
export const validateContact = ({ name, email, message }) => {
  const errors = {};
  const address = email.trim();
  if (!name.trim()) errors.name = 'required';
  if (!address) errors.email = 'required';
  else if (!EMAIL.test(address)) errors.email = 'invalid';
  if (!message.trim()) errors.message = 'required';
  return errors;
};
