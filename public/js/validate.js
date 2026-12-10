// Client-side check: weight and height must be positive numbers.
// This only gives instant feedback. The server validates again,
// because client-side code can always be bypassed.

const form = document.getElementById('bmi-form');
const errorBox = document.getElementById('form-error');

const FIELDS = [
  { name: 'weight', label: 'Weight', unit: 'kilograms' },
  { name: 'height', label: 'Height', unit: 'meters' },
];

form.addEventListener('submit', (event) => {
  const messages = [];

  for (const { name, label, unit } of FIELDS) {
    const input = form.elements[name];
    const text = input.value.trim();
    const number = Number(text.replace(',', '.'));
    let message = '';

    if (text === '') {
      message = `Enter your ${label.toLowerCase()} in ${unit}.`;
    } else if (!Number.isFinite(number) || number <= 0) {
      message = `${label} must be a number greater than 0.`;
    }

    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (message) messages.push(message);
  }

  if (messages.length === 0) {
    errorBox.hidden = true;
    return; // valid -> let the form submit to the server
  }

  event.preventDefault();
  errorBox.innerHTML = '<ul>' + messages.map((m) => `<li>${m}</li>`).join('') + '</ul>';
  errorBox.hidden = false;
});
