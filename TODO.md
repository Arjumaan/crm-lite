# CRM Lite Enhancement Tasks

## Backend
- [ ] Update server/routes/clients.js to support pagination, sorting, and improved filtering.
- [ ] Update server/routes/tasks.js similarly.
- [ ] Add indexes on commonly queried fields in models Client.js and Task.js.
- [ ] Implement new analytics API route (server/routes/analytics.js) with dashboard stats endpoints.
- [ ] Implement new exports API route (server/routes/exports.js) for CSV/PDF exports.
- [ ] Add input validation and security improvements.
- [ ] Add Jest + Supertest backend tests for all routes (auth, clients, tasks, analytics, exports).

## Frontend
- [ ] Refactor Clients.js and Tasks.js to use backend pagination, sorting; add better loading and error handling.
- [ ] Refactor Dashboard.js to use analytics API.
- [ ] Centralize axios instance with token handling.
- [ ] Add reusable UI components for forms and lists.
- [ ] Use Tailwind CSS classes for styling.
- [ ] Add React Testing Library tests for key components.

## Final steps
- [ ] Verify all functionality end-to-end.
- [ ] Confirm final commands and provide complete updated files.
