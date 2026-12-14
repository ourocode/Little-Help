# Little Help

Little Help is a subscription finance dashboard for people who want greater control over recurring spending. 
It brings subscription details, payment history and spending charts together, users can review what they are paying for.

## University project

- Student: Lucas Alex Rodrigues De Araújo
- University: IU International University of Applied Sciences
- Course: Project: Getting Started in Web Programming
- Course code: DLBITPEWP01_E
- Topic: Finance Analytics Dashboard
- Repository: [Little-Help on GitHub](https://github.com/ourocode/Little-Help)

## Current status

Phase 2: Development and reflection. The basic dashboard runs locally with an Express backend and PostgreSQL database.
The subscription form, payment table and two spending charts are implemented. Testing and documentation are in progress.

## Pages and implemented features

### Subscription Tracker

- Add a subscription with its name, category, amount per payment, frequency, importance and start date.
- View saved subscriptions in a table.
- Calculate a monthly-equivalent total: monthly amounts stay the same
- weekly amounts use `amount × 52 / 12`
- yearly amounts use `amount / 12`.
- Mark subscriptions as candidates to divert to investment. 
- The choice is saved, but it does not cancel a subscription, transfer money or reduce the displayed subscription total.

### Payment History

- Show recorded payments with the subscription name, amount paid, payment date and category.
- Search, sort and browse records using DataTables pagination.
- Load payment records from the backend without reloading the whole page.

### Visualizer

- Bar chart showing recorded spending by category.
- Line chart showing recorded spending by month.
- Load chart data from JSON APIs using SQL joins and totals.
- Show a message instead of a chart when there are no payments.

## Navigation and design

Every page has links to all three views:

``` 
Little Help
├── Subscription Tracker  /
├── Payment History       /payments.html
└── Visualizer            /visualizer.html
```

The pages share the same colors, font and navigation. 
Wide tables can scroll horizontally within their containers. 
Each page includes a mobile viewport setting.

## Design diagrams

- [Subscription Tracker wireframe](docs/design/subscription-tracker.png)
- [Payment History wireframe](docs/design/payment-history.png)
- [Visualizer wireframe](docs/design/visualizer.png)
- [Sitemap](docs/design/sitemap.png)
- [Database ERD](docs/design/erd.png)
- [Architecture and data flow](docs/design/architecture.png)

Editable draw.io files are stored in `docs/design`.

## Scope and changes from the original plan

The prototype uses fictional data, AED as its single currency, and weekly, monthly and yearly subscriptions.

**Budget tracking is excluded from this version.** 
Current scope focuses on subscription costs and recorded payments rather than comparing spending against budget limits. 
This exclusion is documented in response to the tutor's Phase 1 feedback.

The following planned features are not implemented:

- Hypothetical investment growth comparison. 
- A third chart is still under consideration.
- There is no investment calculator yet.
- A cumulative recorded-spending total for each subscription.
- A review prompt when several subscriptions share a category.

Other features outside the current scope are user accounts, bank connections, automatic cancellation, real investing,
stock-market data and currency conversion. 
There is no payment-entry form or automatic recurring-payment generator; 
demonstration payments are inserted through SQL.

## Technology

- Frontend: HTML, CSS and JavaScript.
- Payment table: DataTables 3.1.6, loaded from its CDN using the `DataTable` constructor.
- Charts: Chart.js, loaded from its CDN.
- Backend: Node.js and Express.
- Database: PostgreSQL, accessed through the `pg` package.

The current implementation does not load a separate jQuery script.
Internet access is needed to load the DataTables and Chart.js assets. 
The Nova Round font is stored locally; its license is in `public/fonts/OFL.txt`.

## Database and data flow

- `categories` stores the available categories.
- `subscriptions` stores subscription details and references a category.
- `payments` stores individual payments and references a subscription.

One category can have many subscriptions, and one subscription can have many payments. 
Foreign keys link the tables. Payments use a date field and a positive decimal amount.

## How data moves through the application 
``` 
Browser fetch request → Express route → PostgreSQL query
Browser table or chart ← JSON response ← Query results
```

| `GET /api/categories` | Load category choices |
| `GET /api/subscriptions` | Load subscriptions and their categories |
| `POST /api/subscriptions` | Validate and save a subscription |
| `PATCH /api/subscriptions/:subscriptionId` | Save the diversion choice |
| `GET /api/payments` | Load payment history with subscription and category names |
| `GET /api/spending-by-category` | Total recorded payments by category |
| `GET /api/spending-by-month` | Total recorded payments by month, in date order |

## Running locally

You need Node.js/npm, a running PostgreSQL server with `psql` and `createdb`.
Internet access for the chart and table libraries.

### 1. Install the project

Run in a normal terminal:

```
git clone https://github.com/ourocode/Little-Help.git
cd Little-Help
npm ci
```

If you already have the project, just run `npm ci` in its folder.

### 2. Set your database username

In `server.js`, change the Pool's `user: "araujo"` to your PostgreSQL username. 

### 3. Set up the database once

Run from the project folder. Skip this step if your database is already set up.

```
createdb -h localhost -U your_postgres_user littleHelp
psql -h localhost -U your_postgres_user -d littleHelp -v ON_ERROR_STOP=1 -f database/schema.sql
psql -h localhost -U your_postgres_user -d littleHelp -v ON_ERROR_STOP=1 -f database/seed.sql
```

The schema and sample data are intended for a fresh database; do not rerun them on a populated database.

### 4. Start the app

```
node server.js
```

Open [http://localhost:3000](http://localhost:3000). Keep the terminal running while using the app.

## Sample data

The seed contains six categories, nine fictional subscriptions and 20 selected fictional payments. 
Software & Productivity is intentionally left without subscriptions. 
The payments are examples, not a complete billing schedule.

- Monthly-equivalent subscription total: **796.67 AED**.
- Total recorded payments: **1,405.00 AED**.

## Testing and next steps

See [TESTING.md](TESTING.md) for the testing method, results and limitations. 
The original automated checks were run with AI assistance. 
A later Chrome mobile-preview check was performed manually. 
These checks do not cover every browser, physical device or accessibility need.

`npm test` is still a placeholder; the repository does not contain a permanent automated test suite.

## References

Learning and library references are recorded in [sources.txt](sources.txt). 
AI assistance should also be disclosed in the university submission according to the applicable course guidelines.
