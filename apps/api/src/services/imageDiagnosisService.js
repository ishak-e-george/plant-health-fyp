import { Jimp } from "jimp";

function rgbToHsv(red, green, blue) {
  const r = red / 255;
  const g = green / 255;
  const b = blue / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let hue = 0;

  if (delta !== 0) {
    if (max === r) {
      hue = ((g - b) / delta) % 6;
    } else if (max === g) {
      hue = (b - r) / delta + 2;
    } else {
      hue = (r - g) / delta + 4;
    }
  }

  hue = Math.round(hue * 60);
  if (hue < 0) hue += 360;

  const saturation = max === 0 ? 0 : delta / max;
  const value = max;

  return { hue, saturation, value };
}

function roundConfidence(value) {
  return Math.max(0.5, Math.min(Number(value.toFixed(2)), 0.98));
}

export async function diagnosePlantImage(filePath) {
  const image = await Jimp.read(filePath);
  const { width, height, data } = image.bitmap;

  let sampled = 0;
  let yellowPixels = 0;
  let brownStressPixels = 0;
  let greenPixels = 0;

  const stride = Math.max(1, Math.floor((width * height) / 12000));

  for (let index = 0; index < data.length; index += 4 * stride) {
    const red = data[index];
    const green = data[index + 1];
    const blue = data[index + 2];
    const alpha = data[index + 3];

    if (alpha < 32) {
      continue;
    }

    sampled += 1;
    const hsv = rgbToHsv(red, green, blue);

    const isYellow =
      hsv.hue >= 35 &&
      hsv.hue <= 75 &&
      hsv.saturation >= 0.2 &&
      hsv.value >= 0.35 &&
      green >= blue + 12;

    const isBrownStress =
      hsv.hue >= 10 &&
      hsv.hue <= 38 &&
      hsv.saturation >= 0.25 &&
      hsv.value <= 0.7 &&
      red > blue + 18;

    const isGreen =
      hsv.hue >= 70 &&
      hsv.hue <= 165 &&
      hsv.saturation >= 0.2 &&
      hsv.value >= 0.25;

    if (isYellow) yellowPixels += 1;
    if (isBrownStress) brownStressPixels += 1;
    if (isGreen) greenPixels += 1;
  }

  if (sampled === 0) {
    return {
      issueLabel: "Image quality too low",
      confidence: 0.55,
      visualNotes: "The uploaded image could not be sampled reliably for visible leaf features.",
      recommendation: "Retake the image in brighter light with the leaf filling more of the frame.",
      hsvYellowingScore: 0
    };
  }

  const yellowRatio = yellowPixels / sampled;
  const brownRatio = brownStressPixels / sampled;
  const greenRatio = greenPixels / sampled;
  const hsvYellowingScore = Number((yellowRatio * 100).toFixed(2));

  if (yellowRatio >= 0.14) {
    return {
      issueLabel: "Possible chlorosis",
      confidence: roundConfidence(0.72 + yellowRatio),
      visualNotes: `Visible yellowing covers about ${hsvYellowingScore}% of sampled pixels.`,
      recommendation: "Inspect nutrient balance, especially nitrogen, and compare with recent moisture readings.",
      hsvYellowingScore
    };
  }

  if (brownRatio >= 0.08) {
    return {
      issueLabel: "Leaf stress signs",
      confidence: roundConfidence(0.68 + brownRatio),
      visualNotes: `Brown or dark stress-like areas cover about ${Number((brownRatio * 100).toFixed(2))}% of sampled pixels.`,
      recommendation: "Inspect leaves for heat damage, disease spots, or pest-related tissue stress.",
      hsvYellowingScore
    };
  }

  return {
    issueLabel: greenRatio >= 0.2 ? "Healthy visual pattern" : "No strong visual issue detected",
    confidence: roundConfidence(0.66 + greenRatio * 0.2),
    visualNotes:
      greenRatio >= 0.2
        ? "The image is dominated by stable green tones with limited yellowing."
        : "No strong yellowing or stress pattern was detected in the uploaded image.",
    recommendation: "Continue monitoring and compare this image result with sensor-based diagnosis.",
    hsvYellowingScore
  };
}
