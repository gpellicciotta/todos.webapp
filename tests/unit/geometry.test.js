import { describe, expect, it } from 'vitest';
import {
  assertCenterAligned,
  assertCloserThan,
  assertLeftAligned,
  assertNoBorderOverlap,
  assertRightAligned,
  assertStackedBelow,
  assertTextEndAligned,
  assertTextStartAligned,
  assertTopAligned,
  expectCenterAligned,
  expectCloserThan,
  expectLeftAligned,
  expectRightAligned,
  expectStackedBelow,
  expectTextEndAligned,
  expectTextStartAligned,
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

  it('verifies a message line starts where the text inside its field starts, within 1 px', async () => {
    assertTextStartAligned(169.4, 169);
    assertTextStartAligned(168, 169);
    // Catches a hint or error outside `.field`, which starts at the field's border edge, 13 px left of its text.
    expect(() => assertTextStartAligned(156, 169)).toThrow(/text starts within 1px, got message 156px vs field 169px \(delta 13px\)/i);
    expect(() => assertTextStartAligned(170.5, 169, { label: 'goal error start' })).toThrow(/goal error start within 1px/);
    assertTextStartAligned(165, 169, { tolerance: 4 });

    // The wrapper reads the message's text box and the control's content box from the page.
    const message = { evaluate: async () => ({ x: 169.2, y: 0, width: 130.8, height: 20 }) };
    const control = { evaluate: async () => ({ x: 169, y: 0, width: 192, height: 20 }) };
    await expectTextStartAligned(message, control);
    await expect(expectTextStartAligned({ evaluate: async () => ({ x: 156, y: 0, width: 144, height: 20 }) }, control)).rejects.toThrow(/156px vs field 169px/);
  });

  it('verifies an end-aligned counter ends where the text inside its field ends, within 1 px', async () => {
    assertTextEndAligned(345.6, 345);
    expect(() => assertTextEndAligned(358, 345)).toThrow(/text ends within 1px, got message 358px vs field 345px \(delta 13px\)/i);

    const control = { evaluate: async () => ({ x: 45, y: 0, width: 300, height: 20 }) };
    await expectTextEndAligned({ evaluate: async () => ({ x: 290, y: 0, width: 55, height: 20 }) }, control);
    await expect(expectTextEndAligned({ evaluate: async () => ({ x: 290, y: 0, width: 68, height: 20 }) }, control)).rejects.toThrow(/358px vs field 345px/);
  });

  it('fails clearly when a message line shows no text', async () => {
    const control = { evaluate: async () => ({ x: 45, y: 0, width: 300, height: 20 }) };
    await expect(expectTextStartAligned({ evaluate: async () => null }, control)).rejects.toThrow(/message to show text/i);
  });

  it('fails clearly when a locator is hidden or detached', async () => {
    await expect(expectTopAligned(locator(null), locator({ x: 0, y: 0, width: 20, height: 20 })))
      .rejects.toThrow(/visible bounding box/i);
    await expect(expectRightAligned(locator({ x: 0, y: 0, width: 0, height: 0 }), locator({ x: 0, y: 0, width: 20, height: 20 })))
      .rejects.toThrow(/visible bounding box/i);
  });

  it('rejects top, right, bottom, and left border overlaps and accepts inset boxes with positive clearance', () => {
    const bands = [
      { x: 100, y: 50, width: 200, height: 1, side: 'top', owner: 'input.field__control' },
      { x: 299, y: 50, width: 1, height: 44, side: 'right', owner: 'input.field__control' },
      { x: 100, y: 93, width: 200, height: 1, side: 'bottom', owner: 'input.field__control' },
      { x: 100, y: 50, width: 1, height: 44, side: 'left', owner: 'input.field__control' },
    ];
    // Inset ::before box (4 px inside a 44 px control inside the field) clears every border with >= 3 px.
    assertNoBorderOverlap({ x: 259, y: 54, width: 36, height: 36 }, bands, { label: 'mic ::before' });

    // Top overlap and zero-clearance touch with explicit positive minClearance.
    expect(() => assertNoBorderOverlap({ x: 255, y: 50, width: 44, height: 36 }, bands, { label: 'mic hover' }))
      .toThrow(/mic hover.*overlaps input\.field__control top border by 1px/i);
    expect(() => assertNoBorderOverlap({ x: 255, y: 51, width: 36, height: 36 }, bands, { minClearance: 0.5, label: 'close touch' }))
      .toThrow(/close touch.*clears input\.field__control top border by 0px/i);

    // Right overlap.
    expect(() => assertNoBorderOverlap({ x: 265, y: 55, width: 36, height: 34 }, bands, { label: 'right overhang' }))
      .toThrow(/right overhang.*overlaps input\.field__control right border by 2px/i);

    // Bottom overlap.
    expect(() => assertNoBorderOverlap({ x: 259, y: 58, width: 36, height: 38 }, bands, { label: 'entry hover' }))
      .toThrow(/entry hover.*overlaps input\.field__control bottom border by 3px/i);

    // Left overlap.
    expect(() => assertNoBorderOverlap({ x: 98, y: 55, width: 36, height: 34 }, bands, { label: 'left overhang' }))
      .toThrow(/left overhang.*overlaps input\.field__control left border by 3px/i);

    // Borders outside the control's span are ignored.
    assertNoBorderOverlap({ x: 350, y: 50, width: 36, height: 44 }, bands, { label: 'outside span' });
  });
});
