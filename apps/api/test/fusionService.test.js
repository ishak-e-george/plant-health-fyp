import test from "node:test";
import assert from "node:assert/strict";
import { fuseDiagnoses } from "../src/services/fusionService.js";

test("keeps a healthy fused result when inputs are healthy", () => {
  const result = fuseDiagnoses({
    sensorDiagnosis: {
      severity: "healthy",
      label: "Stable sensor condition",
      recommendation: "Continue monitoring.",
      confidence: 0.72
    },
    imageDiagnosis: {
      issueLabel: "Healthy visual pattern",
      recommendation: "Keep monitoring.",
      confidence: 0.74,
      hsvYellowingScore: 2
    },
    latestReading: {
      moisture: 48,
      ph: 6.5,
      ec: 1.3,
      nitrogen: 45,
      phosphorus: 44,
      potassium: 42
    }
  });

  assert.equal(result.severity, "healthy");
  assert.ok(result.healthScore >= 90);
});

test("produces a critical fused result for severe sensor issues", () => {
  const result = fuseDiagnoses({
    sensorDiagnosis: {
      severity: "critical",
      label: "Dehydration risk",
      recommendation: "Water immediately.",
      confidence: 0.88
    },
    imageDiagnosis: null,
    latestReading: {
      moisture: 16,
      ph: 8.1,
      ec: 2.8,
      nitrogen: 12,
      phosphorus: 10,
      potassium: 14
    }
  });

  assert.equal(result.severity, "critical");
  assert.ok(result.healthScore < 50);
  assert.match(result.finalSummary, /Fused critical assessment/i);
});

test("combines image and sensor findings into one likely cause", () => {
  const result = fuseDiagnoses({
    sensorDiagnosis: {
      severity: "warning",
      label: "Nutrient uptake risk",
      recommendation: "Adjust pH gradually.",
      confidence: 0.79
    },
    imageDiagnosis: {
      issueLabel: "Possible chlorosis",
      recommendation: "Inspect nutrient balance.",
      confidence: 0.86,
      hsvYellowingScore: 26
    },
    latestReading: {
      moisture: 36,
      ph: 8.0,
      ec: 1.7,
      nitrogen: 30,
      phosphorus: 28,
      potassium: 32
    }
  });

  assert.equal(result.severity, "critical");
  assert.ok(result.healthScore < 50);
  assert.match(result.likelyCause, /Nutrient uptake risk with possible chlorosis/i);
  assert.match(result.nextAction, /Adjust pH gradually/i);
  assert.match(result.nextAction, /Inspect nutrient balance/i);
});
