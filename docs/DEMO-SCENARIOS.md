# Demo Scenarios

Use fixed, repeatable cases for presentation instead of ad hoc data.

## Scenario 1: Healthy plant

Goal:
- show the system in a stable, healthy state

Suggested data:
- moisture in target range
- temperature moderate
- pH normal
- EC normal
- green-dominant plant image

Expected result:
- healthy dashboard card
- healthy or stable diagnosis
- high health score
- no urgent alerts

## Scenario 2: Dehydration / sensor warning

Goal:
- show rule-based sensor diagnosis clearly

Suggested data:
- low moisture
- optionally high temperature
- no severe image issue required

Expected result:
- sensor diagnosis such as `Dehydration risk` or `Heat stress risk`
- warning or critical health state
- actionable recommendation
- alert visible on dashboard and plant details

## Scenario 3: Chlorosis / image-based warning with fusion

Goal:
- show multimodal value, not just sensor-only logic

Suggested data:
- uploaded image with visible yellowing
- moderate nutrient or pH issue in latest reading

Expected result:
- image diagnosis such as `Possible chlorosis`
- fusion combines sensor and image findings
- lowered health score
- clear final summary and next action

## Screenshots to capture

- dashboard
- plants list
- plant details for healthy case
- plant details for warning/fused case
- diagnosis upload/result page
- sensors page
- farm view
- sensor view

## Presentation flow

Suggested order:
1. dashboard overview
2. open plants list
3. open one plant record
4. show readings, alerts, and history
5. upload image and run diagnosis
6. show fused result
7. show farm/sensor monitoring views

## Final check before demo

- seed DB with known records
- confirm backend starts cleanly
- confirm frontend starts cleanly
- confirm uploads folder is writable
- confirm all three scenarios still produce the expected outputs
