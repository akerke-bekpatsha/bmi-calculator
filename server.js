const path = require('path');
const express = require('express');
const bmiRoutes = require('./routes/bmi');

const app = express();
const PORT = 3000;

// Parse HTML form submissions (application/x-www-form-urlencoded) into req.body
app.use(express.urlencoded({ extended: true }));

// Serve CSS and client-side JS from /public
app.use(express.static(path.join(__dirname, 'public')));

// Routes: GET / and POST /calculate-bmi
app.use('/', bmiRoutes);

// Anything else -> 404
app.use((req, res) => {
  res.status(404).send('404: page not found');
});

app.listen(PORT, () => {
  console.log(`BMI calculator is running at http://localhost:${PORT}`);
});
