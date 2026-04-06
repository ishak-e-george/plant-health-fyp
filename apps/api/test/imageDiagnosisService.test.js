import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { Jimp } from "jimp";
import { diagnosePlantImage } from "../src/services/imageDiagnosisService.js";

async function withTempImage(color, run) {
  const dir = await mkdtemp(join(tmpdir(), "plant-image-test-"));
  const filePath = join(dir, "fixture.png");

  try {
    const image = new Jimp({ width: 32, height: 32, color });
    await image.write(filePath);
    await run(filePath);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test("detects chlorosis from a yellow-dominant image", async () => {
  await withTempImage(0xffff00ff, async (filePath) => {
    const result = await diagnosePlantImage(filePath);

    assert.equal(result.issueLabel, "Possible chlorosis");
    assert.ok(result.hsvYellowingScore >= 14);
  });
});

test("detects healthy visual pattern from a green-dominant image", async () => {
  await withTempImage(0x00aa00ff, async (filePath) => {
    const result = await diagnosePlantImage(filePath);

    assert.equal(result.issueLabel, "Healthy visual pattern");
    assert.ok(result.confidence >= 0.66);
  });
});
