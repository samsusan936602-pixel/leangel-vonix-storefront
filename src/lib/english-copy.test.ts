import { describe, expect, it } from "vitest";
import { assertEnglishVisitorCopy, findEnglishCopyViolations } from "./english-copy";

describe("English visitor copy", () => {
  it.each(["涓枃", "Add to cart 璺?$20", "40閳?9", "390鑴?44", "婕?2026", "bad 锟?text"])(
    "rejects non-English or damaged copy: %s",
    (value) => expect(findEnglishCopyViolations(value).length).toBeGreaterThan(0),
  );

  it.each(["LEANGEL VONIX", "Add to cart — $20.00", "© 2026", "7-day returns", "Crochet & Embroidery"])(
    "accepts English copy and valid punctuation: %s",
    (value) => expect(findEnglishCopyViolations(value)).toEqual([]),
  );

  it("reports each violation at its source index", () => {
    expect(findEnglishCopyViolations("OK 中 then 锟?"))
      .toEqual(expect.arrayContaining([
        { token: "中", index: 3 },
        { token: "锟", index: 10 },
        { token: "锟?", index: 10 },
      ]));
  });

  it("throws a diagnostic error for invalid visitor copy", () => {
    expect(() => assertEnglishVisitorCopy("English 锟?"))
      .toThrow(/Non-English or damaged visitor copy/);
  });

  it.each(["broken \uFFFD text", "FranÃ§ais", "itâ€™s broken", "price Â£20"])(
    "rejects replacement characters and common mojibake: %s",
    (value) => expect(findEnglishCopyViolations(value)).not.toEqual([]),
  );
});
