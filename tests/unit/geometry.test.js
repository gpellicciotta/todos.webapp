import { describe, expect, it } from 'vitest';
import {
  assertCenterAligned,
  assertCloserThan,
  assertLeftAligned,
  assertRightAligned,
  assertStackedBelow,
  assertTopAligned,
  expectCenterAligned,
  expectCloserThan,
  expectLeftAligned,
  expectRightAligned,
  expectStackedBelow,
  expectTopAligned,
} from '../e2e/geometry.js';

const locator = (box) => ({
  boundingBox: async () => box,
});

describe('UI geometry assertions', () => {
  it('verifies top-edge alignment within tolerance and rejects vertical drift', async () => {
    assertTopAligned({ x: 10, y: 100, width: 80, height: 36 }, { x: 110, y: 101.5, width: 200, height: 72 });
    expect(() => assertTopAligned(
      { x: 10, y: 136, width: 80, height: 36 },
      { x: 110, y: 100, width: 200, height: 72 },
    )).toThrow(/top edges.*136.*100/i);

    await expectTopAligned(
      locator({ x: 0, y: 40, width: 60, height: 20 }),
      locator({ x: 80, y: 41, width: 120, height: 44 }),
    );
    await expect(expectTopAligned(
      locator({ x: 0, y: 52, width: 60, height: 20 }),
      locator({ x: 80, y: 40, width: 120, height: 44 }),
    )).rejects.toThrow(/top edges/i);
  });

  it('verifies vertical center-line alignment within 1 px and rejects drift', async () => {
    assertCenterAligned({ x: 10, y: 52, width: 70, height: 20 }, { x: 90, y: 40, width: 60, height: 44 });
    expect(() => assertCenterAligned(
      { x: 10, y: 40, width: 70, height: 20 },
      { x: 90, y: 40, width: 60, height: 44 },
    )).toThrow(/center lines.*50.*62/i);

    await expectCenterAligned(
      locator({ x: 10, y: 52.5, width: 70, height: 20 }),
      locator({ x: 90, y: 40, width: 60, height: 44 }),
    );
    await expect(expectCenterAligned(
      locator({ x: 10, y: 48, width: 70, height: 20 }),
      locator({ x: 90, y: 40, width: 60, height: 44 }),
    )).rejects.toThrow(/center lines/i);
  });

  it('verifies left-edge and optical right-edge alignment', async () => {
    assertLeftAligned({ x: 128, y: 40, width: 180, height: 36 }, { x: 129, y: 88, width: 180, height: 72 });
    expect(() => assertLeftAligned(
      { x: 16, y: 40, width: 96, height: 36 },
      { x: 128, y: 88, width: 180, height: 36 },
    )).toThrow(/left edges/i);

    // Optical right edge: 20 px glyph inside a negatively inset 44 px icon button matches a primary button's right edge.
    assertRightAligned({ x: 342, y: 18, width: 20, height: 20 }, { x: 298, y: 120, width: 64, height: 36 });
    expect(() => assertRightAligned(
      { x: 330, y: 18, width: 20, height: 20 },
      { x: 298, y: 120, width: 64, height: 36 },
    )).toThrow(/right edges.*350.*362/i);

    await expectLeftAligned(
      locator({ x: 120, y: 10, width: 50, height: 20 }),
      locator({ x: 121, y: 40, width: 50, height: 20 }),
    );
    await expectRightAligned(
      locator({ x: 310, y: 10, width: 50, height: 20 }),
      locator({ x: 260, y: 50, width: 100, height: 36 }),
    );
  });

  it('verifies vertical stacking without overlap', async () => {
    assertStackedBelow({ x: 16, y: 40, width: 358, height: 36 }, { x: 16, y: 84, width: 358, height: 64 }, { minGap: 4 });
    expect(() => assertStackedBelow(
      { x: 16, y: 40, width: 358, height: 36 },
      { x: 200, y: 40, width: 160, height: 64 },
    )).toThrow(/vertical stack/i);

    await expectStackedBelow(
      locator({ x: 0, y: 10, width: 100, height: 30 }),
      locator({ x: 0, y: 48, width: 100, height: 30 }),
    );
  });

  it('enforces Gestalt proximity so intra-item gaps stay tighter than inter-item gaps', async () => {
    assertCloserThan(
      { x: 16, y: 100, width: 120, height: 20 },
      { x: 16, y: 122, width: 300, height: 20 },
      { x: 16, y: 152, width: 120, height: 20 },
    );
    // Catches a 44 px icon button inflating row 1 so the comment sits 12 px below its header and 8 px above the next row.
    expect(() => assertCloserThan(
      { x: 16, y: 112, width: 120, height: 20 },
      { x: 16, y: 144, width: 300, height: 20 },
      { x: 16, y: 172, width: 120, height: 20 },
    )).toThrow(/inner gap \(12px\) must be smaller than outer gap \(8px\)/i);

    await expectCloserThan(
      locator({ x: 0, y: 0, width: 80, height: 20 }),
      locator({ x: 0, y: 22, width: 160, height: 20 }),
      locator({ x: 0, y: 52, width: 80, height: 20 }),
    );
  });

  it('fails clearly when a locator is hidden or detached', async () => {
    await expect(expectTopAligned(locator(null), locator({ x: 0, y: 0, width: 20, height: 20 })))
      .rejects.toThrow(/visible bounding box/i);
    await expect(expectRightAligned(locator({ x: 0, y: 0, width: 0, height: 0 }), locator({ x: 0, y: 0, width: 20, height: 20 })))
      .rejects.toThrow(/visible bounding box/i);
  });
});
