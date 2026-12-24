/** What the page and the sandboxed preview say to each other. */
export type Kit = 'html' | 'react' | 'vue' | 'svelte' | 'angular' | 'next' | 'api' | 'fullstack';
export type Files = Record<string, string>;
export interface Compiled {
  modules: Record<string, { code: string; css?: string; classes?: Record<string, string>; client?: boolean; server?: boolean }>;
  libs: string[];
  error?: { file?: string; line?: number; message: string };
}
export interface Boot {
  id: number;
  kit: Kit;
  modules: Compiled['modules'];
  files: Files;
  html: string;
  entry?: string;
  serverEntry?: string;
  url: string;
  storage: Record<string, string>;
  cookies: string;
  wasm?: ArrayBuffer;
  test?: { code: string; i: number };
  sqlSeed?: string;
}
export interface LogMsg {
  t: 'log';
  level: 'log' | 'info' | 'warn' | 'error';
  side: 'page' | 'server';
  text: string;
  file?: string;
  line?: number;
}
export interface NetMsg {
  t: 'net';
  n: number;
  method: string;
  url: string;
  status?: number;
  ms?: number;
  reqBody?: string;
  resBody?: string;
  reqHeaders?: Record<string, string>;
  resHeaders?: Record<string, string>;
  failed?: string;
}
export interface DbTable {
  name: string;
  columns: string[];
  rows: unknown[][];
  total: number;
}
export interface TestResult {
  name: string;
  ok: boolean;
  error?: string;
}
export type FrameMsg =
  | LogMsg
  | NetMsg
  | { t: 'ready' }
  | { t: 'db'; tables: DbTable[] }
  | { t: 'url'; url: string }
  | { t: 'load'; url: string }
  | { t: 'storage'; storage: Record<string, string>; cookies: string }
  | { t: 'tests'; names: string[] }
  | { t: 'result'; i: number; r: TestResult }
  | { t: 'size'; w: number; h?: number; n: number }
  | { t: 'answer'; n: number; res: ApiAnswer }
  | { t: 'query'; sql: string };
export interface ApiAnswer {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  ms: number;
  error?: string;
}
export interface ApiCall {
  method: string;
  url: string;
  headers: Record<string, string>;
  body?: string;
}
