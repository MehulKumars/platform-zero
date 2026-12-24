import { compile, toScript } from './compile.ts';
onmessage = async (e: MessageEvent) => {
  const { id, files, kit, tests } = e.data;
  const r = await compile(files, kit);
  let test: string | undefined, error: string | undefined;
  if (tests !== undefined)
    try {
      test = toScript(tests, 'checks.js', { jsx: false, module: true });
    } catch (x) {
      error = String((x as Error).message);
    }
  postMessage({ id, r, test, error });
};
