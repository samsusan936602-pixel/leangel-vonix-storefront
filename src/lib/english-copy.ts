export interface EnglishCopyViolation {
  token: string;
  index: number;
}

const han = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/gu;
const mojibake = /\uFFFD|(?:Ã.|Â.|â€.|ï¿½)/gu;
const damagedTokens = ["璺?", "閳?", "鑴?", "婕?", "锟?"];

export function findEnglishCopyViolations(value: string): EnglishCopyViolation[] {
  const violations: EnglishCopyViolation[] = [];

  for (const match of value.matchAll(han)) {
    violations.push({ token: match[0], index: match.index ?? 0 });
  }

  for (const token of damagedTokens) {
    let index = value.indexOf(token);
    while (index >= 0) {
      if (!violations.some((violation) => violation.index === index && violation.token === token)) {
        violations.push({ token, index });
      }
      index = value.indexOf(token, index + token.length);
    }
  }

  for (const match of value.matchAll(mojibake)) {
    violations.push({ token: match[0], index: match.index ?? 0 });
  }

  return violations.sort((a, b) => a.index - b.index);
}

export function assertEnglishVisitorCopy(value: string): void {
  const violations = findEnglishCopyViolations(value);
  if (violations.length) {
    throw new Error(`Non-English or damaged visitor copy: ${JSON.stringify(violations)}`);
  }
}
