// Business logic for the BMI calculator. No Express code here, so it is easy to test.

const FIELDS = [
  { name: 'weight', label: 'Weight', unit: 'kilograms' },
  { name: 'height', label: 'Height', unit: 'meters' },
];

// Server-side validation: both values must be present,
// finite numbers, and strictly greater than 0.
function validateInput(body) {
  const errors = [];
  const values = {};

  for (const { name, label, unit } of FIELDS) {
    const raw = body[name];

    // Missing, empty, or sent twice (an array) -> not a usable value.
    if (typeof raw !== 'string' || raw.trim() === '') {
      errors.push(`Enter your ${label.toLowerCase()} in ${unit}.`);
      continue;
    }

    // Accept both "1.75" and "1,75".
    const number = Number(raw.trim().replace(',', '.'));

    if (!Number.isFinite(number) || number <= 0) {
      errors.push(`${label} must be a number greater than 0.`);
      continue;
    }

    values[name] = number;
  }

  return { errors, values };
}

// BMI = weight (kg) / height^2 (m), rounded to 1 decimal.
function calculateBmi(weightKg, heightM) {
  const bmi = weightKg / (heightM * heightM);
  return Math.round(bmi * 10) / 10;
}

// The category is chosen from the rounded value, so it always matches
// the number shown to the user.
function getCategory(bmi) {
  if (bmi < 18.5) {
    return { key: 'underweight', label: 'Underweight', message: 'Your BMI is below the normal range.' };
  }
  if (bmi < 25) {
    return { key: 'normal', label: 'Normal weight', message: 'Your BMI is in the normal range.' };
  }
  if (bmi < 30) {
    return { key: 'overweight', label: 'Overweight', message: 'Your BMI is above the normal range.' };
  }
  return { key: 'obese', label: 'Obese', message: 'Your BMI is in the obese range.' };
}

module.exports = { validateInput, calculateBmi, getCategory };
