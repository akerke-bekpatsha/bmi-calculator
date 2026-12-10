// Builds the HTML page. User input is echoed back into the page,
// so every value goes through escapeHtml() to prevent XSS.

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderErrors(errors) {
  if (errors.length === 0) {
    return '<div id="form-error" class="alert" role="alert" hidden></div>';
  }
  const items = errors.map((e) => `<li>${escapeHtml(e)}</li>`).join('');
  return `<div id="form-error" class="alert" role="alert"><ul>${items}</ul></div>`;
}

function renderResult(result) {
  if (!result) return '';
  return `
      <section class="result result--${result.key}" role="status">
        <p class="result__value">${escapeHtml(result.bmi)}</p>
        <div>
          <h2 class="result__category">${escapeHtml(result.label)}</h2>
          <p class="result__message">${escapeHtml(result.message)}</p>
        </div>
      </section>`;
}

function renderPage({ form = {}, errors = [], result = null } = {}) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>BMI calculator</title>
  <link rel="stylesheet" href="/css/style.css">
</head>
<body>
  <main class="card">
    <h1>BMI calculator</h1>
    <p class="card__intro">Enter your weight and height to see your body mass index.</p>

    <form id="bmi-form" action="/calculate-bmi" method="POST" novalidate>
      ${renderErrors(errors)}

      <div class="field">
        <label for="weight">Weight (kg)</label>
        <input id="weight" name="weight" type="text" inputmode="decimal"
               placeholder="e.g. 68" autocomplete="off" value="${escapeHtml(form.weight)}">
      </div>

      <div class="field">
        <label for="height">Height (m)</label>
        <input id="height" name="height" type="text" inputmode="decimal"
               placeholder="e.g. 1.75" autocomplete="off" value="${escapeHtml(form.height)}">
      </div>

      <button type="submit">Calculate BMI</button>
    </form>
    ${renderResult(result)}

    <ul class="legend" aria-label="BMI categories">
      <li class="legend__item legend__item--underweight">Underweight: below 18.5</li>
      <li class="legend__item legend__item--normal">Normal weight: 18.5 to 24.9</li>
      <li class="legend__item legend__item--overweight">Overweight: 25 to 29.9</li>
      <li class="legend__item legend__item--obese">Obese: 30 and above</li>
    </ul>
  </main>
  <script src="/js/validate.js"></script>
</body>
</html>`;
}

module.exports = { renderPage };
