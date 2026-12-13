export const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export const isPositiveNumber = (value) => {
  const number = Number(value);
  return value !== '' && Number.isFinite(number) && number > 0;
};

export const isValidPhone = (value) => {
  const digits = value.replace(/\D/g, '');
  return /^[+\d\s()-]+$/.test(value.trim()) && digits.length >= 8 && digits.length <= 15;
};
