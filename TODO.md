# Plant Health FYP To-Do

This checklist reflects the current real project state after frontend integration cleanup, backend stabilization, and the first automated test pass.

## Completed

### Core system

- [x] React frontend scaffolded
- [x] Express API scaffolded
- [x] PostgreSQL schema, migrations, and seed scripts added
- [x] plants CRUD implemented
- [x] zones CRUD implemented
- [x] devices CRUD implemented
- [x] sensor reading ingestion implemented
- [x] latest and history reading endpoints implemented
- [x] rule-based sensor diagnosis implemented
- [x] image upload implemented
- [x] image diagnosis implemented
- [x] fused diagnosis and health scoring implemented
- [x] alerts implemented
- [x] plant timeline / medical-record history implemented

### Frontend integration

- [x] dashboard connected to real backend data
- [x] plants page connected to DB-backed records
- [x] plant details page connected to DB-backed records
- [x] diagnosis page connected to upload/image/fusion flow
- [x] sensors page connected to real monitoring data
- [x] farm view connected to backend zones
- [x] sensor view connected to backend devices/readings
- [x] add plant flow implemented
- [x] diagnosis action flow implemented from plant details
- [x] placeholder dashboard values removed or made truthful
- [x] loading states added to main pages
- [x] empty states added to main pages
- [x] readable frontend error states added to main pages

### Backend quality

- [x] central error-handling middleware added
- [x] async route wrapping added
- [x] request validation added for main demo-critical flows
- [x] structured error responses added
- [x] demo-critical API failures made readable

### Testing

- [x] backend test runner added
- [x] sensor diagnosis service tests added
- [x] fusion scoring tests added
- [x] image diagnosis tests added
- [x] critical API validation/error tests added
- [x] test suite passing (`13/13`)

## Remaining work

### Phase D: Demo and submission readiness

- [ ] prepare reliable seeded demo data for 3 fixed cases
- [ ] verify healthy plant scenario end to end
- [ ] verify dehydration warning scenario end to end
- [ ] verify chlorosis/image-warning scenario end to end
- [ ] capture clean screenshots for all main pages
- [ ] prepare one short demo script for presentation
- [ ] prepare one short limitations section
- [ ] prepare one short future work section

### Optional improvements if time remains

- [ ] improve dashboard trend depth beyond moisture
- [ ] add more sensor diagnosis cases
- [ ] strengthen image-analysis realism with more varied examples
- [ ] add integration tests against a seeded PostgreSQL instance
- [ ] polish UI microcopy and spacing

## Out of scope for the current core

- [ ] Flutter mobile app
- [ ] realtime push notifications
- [ ] automation / irrigation relay control
- [ ] large-model or RAG explanation layer
- [ ] advanced production disease classifier

## Working project summary

The core backend, diagnosis pipeline, and web dashboard are implemented. The remaining work is mostly demo preparation, documentation clarity, seeded scenario reliability, screenshots, and final submission polish.
