# Assignment 1: BMI Calculator with Routing in Node.js

**Name:** Bekpatsha Akerke
**Group:** SE-2508

## Objective

Build a small BMI (Body Mass Index) web service with Node.js and Express. The user enters weight and height in an HTML form, the server validates the input, calculates BMI, and shows the value and its category on the page.

## Project structure

```
bmi-calculator/
├── server.js            # app setup: middleware, routes, port 3000
├── routes/
│   └── bmi.js           # GET /  and  POST /calculate-bmi
├── services/
│   └── bmi.js           # validation, BMI formula, category rules
├── views/
│   └── page.js          # builds the HTML page (form, errors, result)
├── public/
│   ├── css/style.css    # styling, color-coded result
│   └── js/validate.js   # client-side validation message
├── screenshots/         # screenshots used in this report
└── package.json
```

Each file has one job: `server.js` configures the app, the router handles requests, the service holds the logic, and the view produces HTML.

## How to run

```bash
npm install
npm start
```

Open http://localhost:3000.

## Steps

### Step 1. Create a new Node.js project

Checked that Node.js is installed (`node -v`), created the project folder, initialized it with `npm init -y`, and installed Express with `npm install express`. `npm init -y` created `package.json`, and `npm install express` added Express to `dependencies` and created `node_modules`. I also added `start` and `dev` scripts to `package.json` and a `.gitignore` that excludes `node_modules`.

![Step 1: node -v, npm init -y and npm install express](screenshots/step1-setup.png)

### Step 2. Create an Express server

`server.js` creates the app with `express()` and starts listening on port 3000.

```js
const app = express();
const PORT = 3000;

app.listen(PORT, () => {
  console.log(`BMI calculator is running at http://localhost:${PORT}`);
});
```

![Step 2: server started, console message in the terminal](screenshots/step2-server-running.png)

### Step 3. Middleware and request parsing

`express.urlencoded({ extended: true })` parses the data sent by an HTML form (`application/x-www-form-urlencoded`) and puts it into `req.body`, so the POST route can read `req.body.weight` and `req.body.height`. `express.static` serves the CSS and client-side JS from the `public` folder.

```js
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
```

In Express 5, `req.body` is `undefined` when nothing was parsed, so the route uses `req.body ?? {}` to avoid a crash.

![Step 3: middleware in server.js](screenshots/step3-middleware.png)

### Step 4. BMI calculator endpoint

Two routes live in `routes/bmi.js`:

- **GET /** returns the HTML form (weight in kg, height in m).
- **POST /calculate-bmi** reads the input, validates it, calculates BMI and returns the page with the result.

**Server-side validation** (`services/bmi.js`) checks that each value is present, is a finite number, and is strictly greater than 0. Commas are accepted as a decimal separator (`1,75`). If validation fails, the server answers with status **400** and the form shows what is wrong. Entered values stay in the form.

![Step 4a: GET / shows the form](screenshots/step4a-form.png)

![Step 4b: POST /calculate-bmi with invalid input returns an error message](screenshots/step4b-server-validation.png)

### Step 5. Return the BMI result

Formula: `BMI = weight (kg) / height² (m)`, rounded to 1 decimal place.

| Category      | BMI          |
| ------------- | ------------ |
| Underweight   | below 18.5   |
| Normal weight | 18.5 to 24.9 |
| Overweight    | 25 to 29.9   |
| Obese         | 30 and above |

The assignment text leaves small gaps between ranges (for example, 24.95 is neither "< 24.9" nor ">= 25"). To cover every value, the code uses continuous limits: `< 18.5`, `< 25`, `< 30`, otherwise obese. The category is chosen from the rounded value, so it always matches the number shown on the page.

```js
function getCategory(bmi) {
  if (bmi < 18.5) return { key: 'underweight', label: 'Underweight', ... };
  if (bmi < 25)   return { key: 'normal',      label: 'Normal weight', ... };
  if (bmi < 30)   return { key: 'overweight',  label: 'Overweight', ... };
  return                 { key: 'obese',       label: 'Obese', ... };
}
```

The result (BMI value, category and a short message) is displayed on the same page, under the form.

![Step 5: BMI result displayed on the page](screenshots/step5-result.png)

### Step 6. User interface

- Clean, responsive layout: one card, max width 440 px, works on phones (`viewport` meta tag and a media query).
- **Client-side validation** (`public/js/validate.js`) shows a message right away if weight or height is empty or not a positive number. The server validates again, because client-side code can be bypassed.
- **Color-coded result:** blue for underweight, green for normal, yellow for overweight, red for obese. The color comes from a CSS class (`result--normal`, `result--obese`, ...) set by the server.
- User input is escaped before it is placed back into the HTML (`escapeHtml`), which prevents XSS.

![Step 6a: underweight (blue)](screenshots/step6a-underweight.png)

![Step 6b: overweight (yellow)](screenshots/step6b-overweight.png)

![Step 6c: obese (red)](screenshots/step6c-obese.png)

![Step 6d: client-side validation message](screenshots/step6d-client-validation.png)

## Testing

I sent requests to `POST /calculate-bmi` and checked the response.

| Weight (kg) | Height (m) | Status | Result            |
| ----------- | ---------- | ------ | ----------------- |
| 50          | 1.80       | 200    | 15.4, Underweight |
| 68          | 1.75       | 200    | 22.2, Normal weight |
| 68          | 1,75       | 200    | 22.2, Normal weight |
| 85          | 1.75       | 200    | 27.8, Overweight  |
| 100         | 1.70       | 200    | 34.6, Obese       |
| (empty)     | 1.75       | 400    | Enter your weight in kilograms. |
| 70          | (empty)    | 400    | Enter your height in meters. |
| abc         | 1.75       | 400    | Weight must be a number greater than 0. |
| 0           | 1.75       | 400    | Weight must be a number greater than 0. |
| -5          | 1.75       | 400    | Weight must be a number greater than 0. |
| 70          | 0          | 400    | Height must be a number greater than 0. |
| Infinity    | 1.75       | 400    | Weight must be a number greater than 0. |

Boundary values were checked too: 18.4 is Underweight, 18.5 and 24.9 are Normal, 25 and 29.9 are Overweight, 30 is Obese.

## Summary

I started by setting up the project and the Express server, then added the form-parsing middleware. After that I wrote the two routes and moved the logic into a separate `services/bmi.js` file, so the validation and the formula are independent from Express. The most important part was server-side validation: the browser check is only a convenience, so the server rejects missing, non-numeric, infinite, zero and negative values with a 400 response. Last, I styled the page and added the color-coded result. While testing I found that the category limits in the task leave small gaps, so I used continuous ranges. I also noticed that `req.body` can be `undefined` in Express 5 and handled that case.
