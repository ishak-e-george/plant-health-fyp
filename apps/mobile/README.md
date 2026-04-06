# Smart Doctor Mobile

This mobile app is a thin Flutter companion client for the existing Smart Doctor backend.

## Locked MVP Scope

The mobile MVP should implement only these flows:

- plant list
- plant details
- alerts
- image upload and diagnosis result

The mobile app should stay read-heavy and reuse the existing backend as the single source of truth.

## Not In Scope For The MVP

- 3D views
- weather
- watering
- harvest
- auth
- local database
- advanced animation polish

## Technical Direction

- platform: Flutter
- backend source of truth: existing Express/PostgreSQL API
- app role: companion client, not a second full product

## Recommended Build Order

1. scaffold Flutter app
2. set backend base URL config
3. implement plant list
4. implement plant details
5. implement alerts
6. implement image upload and diagnosis result
7. verify one full mobile flow
8. stop
