import test from "node:test";
import assert from "node:assert/strict";
import { diagnoseSensorReading } from "../src/services/sensorDiagnosisService.js";

test("detects critical dehydration risk from very low moisture", () => {
  const result = diagnoseSensorReading({
    moisture: 18,
    temperature: 24,
    ph: 6.4,
    ec: 1.2,
    nitrogen: 40,
    phosphorus: 30,
    potassium: 35
  });

  assert.equal(result.severity, "critical");
  assert.equal(result.diagnosisLabel, "Dehydration risk");
  assert.match(result.recommendation, /Water the plant/i);
});

test("detects heat stress when heat and low moisture are combined", () => {
  const result = diagnoseSensorReading({
    moisture: 32,
    temperature: 31,
    ph: 6.3,
    ec: 1.1,
    nitrogen: 40,
    phosphorus: 40,
    potassium: 40
  });

  assert.equal(result.severity, "warning");
  assert.equal(result.diagnosisLabel, "Heat stress risk");
  assert.ok(result.evidence.some((item) => item.includes("Temperature is 31 C")));
});

test("returns healthy status when readings remain stable", () => {
  const result = diagnoseSensorReading({
    moisture: 48,
    temperature: 24,
    ph: 6.5,
    ec: 1.4,
    nitrogen: 45,
    phosphorus: 42,
    potassium: 44
  });

  assert.equal(result.severity, "healthy");
  assert.equal(result.diagnosisLabel, "Stable sensor condition");
  assert.equal(result.findings.length, 1);
});
