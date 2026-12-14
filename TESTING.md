# Testing record

## Test session

- Date: 11 December 2026 - Dubai.
- Version tested: `dc27c77` 
- Environment: macOS, Node.js 24.18.0, PostgreSQL 18.6 and Google Chrome 158.0.8127.108.
- Browser sizes: 1440 × 1000 desktop, 390 × 844 narrow desktop.
- Data: 6 categories, 9 fictional subscriptions and 20 selected fictional payments from `database/seed.sql`.
- Scope: existing subscription, payment-history and spending-chart features. 
- The investment projection is not implemented and was not tested.

## Method

The original tests were automated with AI assistance using Codex.

The schema and seed files were executed in a temporary PostgreSQL schema. 
The application’s actual Express route and SQL were tested against that schema. 
The tests created temporary subscriptions, changed diversion choices and temporarily emptied the isolated tables.
All database changes were rolled back at the end. 
The working database still contained its original 9 subscriptions and 20 payments afterward.
No application source files were changed during this session.
Server database failures were simulated by rejecting database queries. 
Browser request failures were simulated with HTTP 500 responses; PostgreSQL was not shut down. 
These checks demonstrate error handling.

## Summary

22 of 23 tests passed in the original automated session. 
The mobile viewport setting was then added, and the manual retest below passed.
Syntax checks also passed for `server.js`, `public/app.js`, `public/payments.js` and `public/visualizer.js`.
Tested functionality works with the sample data.
The project is not marked fully tested

## Mobile test

- Date: 11 December 2026 - Dubai.
- Version checked: `70b5873`.
- Tested manually by Lucas using Chrome's mobile preview after adding the viewport setting.
- Result: Pass. The mobile layout looked correct in the preview.
- This was a browser preview check, not a test on a physical phone. The automated test suite was not rerun.

## How to perform the test?

1. Use a separate test database with the same schema and seed data. 
2. Configure the application to use that test database.
3. start it from the project folder with `node server.js`, and open `http://localhost:3000/`.
4. Confirm nine subscriptions, six category options and a monthly-equivalent total.
5. Open/cancel the form; try submitting it empty; add one temporary valid subscription; reload to confirm persistence.
6. Toggle a diversion checkbox and reload. Confirm the saved state, then restore it.
7. Open Payment History. Confirm entries, next-page navigation, restoration after clearing search.
8. Sort Amount Paid both ways and Date ascending.
9. Open Visualizer. 
10. Compare chart values with the API results from `/api/spending-by-category` and `/api/spending-by-month`.
11. Test empty subscription/payment tables. 
12. Confirm hidden charts, both empty messages, an empty payment table and a zero tracker total.
13. Use browser device emulation as well as a narrow desktop window. check that only wide tables scroll horizontally.
14. Record the date, version, actual result and status when repeating a test. 

## Limits of this session

- Only Chrome was tested. Other browsers and physical phones and screen readers remain untested.
- No full accessibility audit, security audit, load test or production deployment test was performed.
