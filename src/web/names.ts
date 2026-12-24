/** The names of the checks in a test file, in order. Shown to the learner as the list of goals. */
export const testNames = (tests: string) =>
  [...tests.matchAll(/^\s*test\(\s*(['"`])((?:\\.|(?!\1).)+)\1/gm)].map((m) => m[2].replace(/\\(.)/g, '$1'));
