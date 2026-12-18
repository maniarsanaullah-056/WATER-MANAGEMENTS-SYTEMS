export const isRequired = (value) => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  return true;
};

export const isPositiveNumber = (value) => Number.isFinite(Number(value)) && Number(value) > 0;
export const isNonNegativeNumber = (value) => Number(value) >= 0 && value !== '' && value !== null && value !== undefined;

export const isPhone = (value) => /^(\+92|0)?3\d{2}[- ]?\d{7}$/.test(String(value || '').trim()) || String(value || '').trim().length >= 10;

export const validateCustomer = (form) => {
  const errors = {};
  if (!isRequired(form.name)) errors.name = 'Customer name is required.';
  if (!isRequired(form.phone)) errors.phone = 'Phone number is required.';
  else if (!isPhone(form.phone)) errors.phone = 'Enter a valid phone number.';
  if (!isRequired(form.address)) errors.address = 'Address is required.';
  if (!isRequired(form.area)) errors.area = 'Area is required.';
  if (!isRequired(form.registrationDate)) errors.registrationDate = 'Registration date is required.';
  return errors;
};

export const validateRider = (form) => {
  const errors = {};
  if (!isRequired(form.name)) errors.name = 'Rider name is required.';
  if (!isRequired(form.phone)) errors.phone = 'Phone number is required.';
  else if (!isPhone(form.phone)) errors.phone = 'Enter a valid phone number.';
  if (!isRequired(form.joiningDate)) errors.joiningDate = 'Joining date is required.';
  return errors;
};

export const validateDelivery = (form) => {
  const errors = {};
  if (!isRequired(form.customerId)) errors.customerId = 'Select a customer.';
  if (!isRequired(form.riderId)) errors.riderId = 'Select a rider.';
  if (!isRequired(form.date)) errors.date = 'Delivery date is required.';
  const qty19 = Number(form.qty19 || 0);
  const qty12 = Number(form.qty12 || 0);
  if (qty19 <= 0 && qty12 <= 0) errors.qty = 'Enter at least one can quantity (19L or 12L).';
  if (!Number.isSafeInteger(qty19) || qty19 < 0) errors.qty19 = 'Enter a whole number of 19L cans.';
  if (!Number.isSafeInteger(qty12) || qty12 < 0) errors.qty12 = 'Enter a whole number of 12L cans.';
  for (const field of ['emptyReturn19', 'emptyReturn12']) {
    const value = Number(form[field] || 0);
    if (!Number.isSafeInteger(value) || value < 0) errors[field] = 'Enter a whole number of empty cans.';
  }
  for (const field of ['price19', 'price12', 'deliveryCharges', 'additionalCharges']) {
    const value = Number(form[field] || 0);
    if (!Number.isFinite(value) || value < 0) errors[field] = 'Enter a non-negative amount.';
  }
  return errors;
};

export const validatePayment = (form) => {
  const errors = {};
  if (!isRequired(form.customerId)) errors.customerId = 'Select a customer.';
  if (!isRequired(form.date)) errors.date = 'Payment date is required.';
  if (!isPositiveNumber(form.amount)) errors.amount = 'Amount must be greater than 0.';
  if (!isRequired(form.method)) errors.method = 'Select a payment method.';
  if (form.receivedBy === 'Rider' && !isRequired(form.receivedByRiderId)) errors.receivedByRiderId = 'Select the rider who received the payment.';
  return errors;
};

export const validateExpense = (form) => {
  const errors = {};
  if (!isRequired(form.title)) errors.title = 'Expense title is required.';
  if (!isRequired(form.category)) errors.category = 'Select a category.';
  if (!isPositiveNumber(form.amount)) errors.amount = 'Amount must be greater than 0.';
  if (!isRequired(form.date)) errors.date = 'Date is required.';
  if (!isRequired(form.paymentMethod)) errors.paymentMethod = 'Select a payment method.';
  return errors;
};

export const hasErrors = (errors) => Object.keys(errors).length > 0;
