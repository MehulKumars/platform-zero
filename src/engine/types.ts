export type Lang = 'py' | 'js' | 'ts' | 'sql' | 'go' | 'cpp';
export const LANG_NAME: Record<Lang, string> = { py: 'Python', js: 'JavaScript', ts: 'TypeScript', sql: 'SQL', go: 'Go', cpp: 'C++' };

export interface TextStep { id: string; t: 'text'; html: string }
export interface PredictStep { id: string; t: 'predict'; lang: Lang; code: string; html: string; output: string; options?: string[]; why: string; ask: string }
export interface QuizStep { id: string; t: 'quiz'; q: string; options: { html: string; ok: boolean; why: string }[]; multi: boolean }
export interface FillStep { id: string; t: 'fill'; lang: Lang; prompt: string; code: string; blanks: string[][]; output: string; why: string }
export interface OrderStep { id: string; t: 'order'; lang: Lang; prompt: string; lines: string[]; extra: string[]; output: string; why: string }
export interface CodeStep { id: string; t: 'code'; lang: Lang; title: string; prompt: string; starter: string; solution: string; tests: string;
  hints: string[]; wrong: string[]; seed?: string; seed2?: string; ordered?: boolean; why: string; expectError?: string;
}
export interface SimStep { id: string; t: 'sim'; name: string; props: Record<string, unknown>; prompt: string; why: string }
export interface OpenStep { id: string; t: 'open'; prompt: string; model: string; rubric: string[] }
export interface AskStep { id: string; t: 'ask'; items: { q: string; a: string }[] }
export interface TermStep { id: string; t: 'term'; title: string; prompt: string; setup: string; goals: { label: string; expr: string }[]; solution: string; hints: string[]; why: string }
export interface ChatStep { id: string; t: 'chat'; title: string; prompt: string; start: string; nodes: Record<string, ChatNode>; goal: number; debrief: string }
export interface ChatNode { who?: string; say: string; picks?: { text: string; to: string; pts: number; note: string }[]; end?: string }
export interface DesignStep { id: string; t: 'design'; title: string; prompt: string; mission: string; why: string }

export type Step = (TextStep | PredictStep | QuizStep | FillStep | OrderStep | CodeStep | SimStep | OpenStep | AskStep | TermStep | ChatStep | DesignStep) & { id: string };

export interface Card { id: string; front: string; back: string }
export interface Lesson {
  id: string; line: string; n: number; title: string; goal: string; min: number; needs: string[]; capstone: boolean;
  steps: Step[]; cards: Card[];
}

export type SigType = 'int' | 'float' | 'bool' | 'str' | 'void' | 'List' | 'Tree' | `${string}[]`;
export interface FnSig { kind: 'fn'; name: string; args: { name: string; type: SigType }[]; ret: SigType }
export interface ClassSig { kind: 'class'; name: string; ctor: { name: string; type: SigType }[]; methods: { name: string; args: { name: string; type: SigType }[]; ret: SigType }[] }
export type Sig = FnSig | ClassSig;
export type Cmp = 'exact' | 'set' | 'deepset' | 'float';

export interface ProblemCase { in: unknown[]; out: unknown; hidden?: boolean; big?: boolean }
export interface Problem {
  id: string; title: string; pattern: string; level: 1 | 2 | 3; core: boolean; lesson?: string; companies?: string;
  sig: Sig; cmp: Cmp; statement: string; examples: { in: unknown[]; out: unknown; note?: string }[]; limits: string[];
  hints: string[]; approach: string; time: string; space: string; timeOptions: string[]; solution: string; pitfalls: string; followups: { q: string; a: string }[];
  cases: ProblemCase[];
}

export interface LessonMeta { id: string; line: string; n: number; title: string; goal: string; min: number; needs: string[]; capstone: boolean; activities: number }
export interface ProblemMeta { id: string; title: string; pattern: string; level: 1 | 2 | 3; core: boolean; lesson?: string }
export interface LineDef { id: string; name: string; short: string; color: string; dark: string; about: string; terminus: string }
export interface RouteDef { id: string; name: string; about: string; stops: string[]; basis: string }
export interface SearchDoc { id: string; kind: 'lesson' | 'problem' | 'question'; title: string; text: string }
export interface ContentIndex { lines: LineDef[]; lessons: LessonMeta[]; problems: ProblemMeta[]; routes: RouteDef[]; cards: (Card & { lesson: string })[]; search: SearchDoc[]; built: string }
