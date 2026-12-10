const express = require('express');
const { validateInput, calculateBmi, getCategory } = require('../services/bmi');
const { renderPage } = require('../views/page');

const router = express.Router();

// GET / -> show the empty form
router.get('/', (req, res) => {
  res.send(renderPage());
});

// POST /calculate-bmi -> validate, calculate, show the result on the page
router.post('/calculate-bmi', (req, res) => {
  // In Express 5 req.body is undefined when nothing was parsed, so fall back to {}.
  const body = req.body ?? {};
  const form = { weight: body.weight, height: body.height };

  const { errors, values } = validateInput(body);
  if (errors.length > 0) {
    return res.status(400).send(renderPage({ form, errors }));
  }

  const bmi = calculateBmi(values.weight, values.height);
  const category = getCategory(bmi);

  res.send(renderPage({ form, result: { bmi: bmi.toFixed(1), ...category } }));
});

module.exports = router;
