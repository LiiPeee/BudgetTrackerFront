import { isOlderVersion } from "./version";

describe("isOlderVersion", () => {
  it.each([
    ["1.0", "1.0.0", false],
    ["1.0.0", "1.0.1", true],
    ["1.2", "1.10", true],
    ["2.0", "1.9.9", false],
    ["1.0.1", "1.0", false],
  ])("%s é mais antiga que %s? %s", (current, minimum, expected) => {
    expect(isOlderVersion(current, minimum)).toBe(expected);
  });
});
