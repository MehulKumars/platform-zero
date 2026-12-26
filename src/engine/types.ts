import type { Files, Kit } from '../web/types.ts';
import type { Frame } from './walk.ts';
export type Lang = 'py' | 'js' | 'ts' | 'sql' | 'go' | 'cpp';
export const LANG_NAME: Record<Lang, string> = { py: 'Python', js: 'JavaScript', ts: 'TypeScript', sql: 'SQL', go: 'Go', cpp: 'C++' };

export interface TextStep { id: string; t: 'text'; html: string }
export interface PredictStep { id: string; t: 'predict'; lang: Lang; code: string; html: string; output: string; options?: string[]; why: string; ask: string; walk?: ShowStep }
/** Something to step through: how a piece of code is worked out, or a picture of an algorithm at work. */
export interface ShowStep { id: string; t: 'show'; from: 'walk' | 'viz'; lang: string; title: string; prompt: string; code: string; html: string[]; frames: Frame[]; why: string; exprs?: string[][]; given?: string; out?: string; draw?: string }
/** The exact rule, the reason behind it, or more for the curious. */
export interface NoteStep { id: string; t: 'note'; kind: 'rule' | 'why' | 'deep'; title: string; html: string }
export interface QuizStep { id: string; t: 'quiz'; q: string; options: { html: string; ok: boolean; why: string }[]; multi: boolean }
export interface FillStep { id: string; t: 'fill'; lang: Lang; prompt: string; code: string; blanks: string[][]; output: string; why: string }
export interface OrderStep { id: string; t: 'order'; lang: Lang | 'text'; prompt: string; lines: string[]; extra: string[]; output: string; why: string }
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

/** A small website or server the learner edits, with a live preview and checks. */
export interface WebStep { id: string; t: 'web'; kit: Kit; title: string; prompt: string; files: Files; solution: Files; tests: string; names: string[]; hints: string[]; wrong: { files: Files; note: string }[]; open: string; locked: string[]; goal: boolean; url?: string; why: string }
/** A live example to play with. The checks only prove that what the text says about it is true. */
export interface DemoStep { id: string; t: 'demo'; kit: Kit; title: string; prompt: string; files: Files; tests: string; open: string; url?: string; why: string }
export interface SpotStep { id: string; t: 'spot'; lang: string; prompt: string; code: string; html: string[]; answers: number[]; near: Record<number, string>; why: string }
export interface SortStep { id: string; t: 'sort'; prompt: string; buckets: string[]; items: { html: string; bucket: number; why: string }[]; why: string }
export interface InspectStep { id: string; t: 'inspect'; title: string; prompt: string; html: string; css: string; issues: { sel: string; label: string; why: string }[]; why: string }
export interface StudioStep { id: string; t: 'studio'; title: string; prompt: string; start: string; solution: string; tests: string; names: string[]; hints: string[]; palette?: string[]; why: string }

/** Code beside what it gives: a real page for HTML and CSS, or what a program shows. */
export interface SeeStep { id: string; t: 'see'; lang: string; title: string; panes: { name: string; lang: string; code: string; html: string }[]; doc?: string; output?: string; note: string }
/** Code with brackets under its pieces, each with a name. */
export interface AnatomyStep { id: string; t: 'anatomy'; lang: string; title: string; lines: string[]; wide: number; parts: { line: number; a: number; b: number; row: number; name: string; html: string }[] }
/** Who asks whom, from top to bottom. */
export interface FlowStep { id: string; t: 'flow'; title: string; who: string[]; steps: { from: number; to: number; html: string }[]; note: string }
/** A drawing, as SVG in the colours of the site. */
export interface PicStep { id: string; t: 'pic'; title: string; svg: string; alt: string; note: string }
/** HTML as boxes inside boxes. */
export interface NestStep { id: string; t: 'nest'; title: string; code: string; html: string; note: string }
/** New words and what they mean. "~" in front of a word marks an everyday word, which other lessons can use freely. */
export interface WordsStep { id: string; t: 'words'; items: { word: string; forms: string[]; common?: boolean; html: string }[] }
/** Parts that explain. There's nothing to answer in them. */
export const QUIET = new Set<string>(['text', 'ask', 'note', 'see', 'anatomy', 'flow', 'nest', 'pic', 'words']);

export type Step = (PicStep | SeeStep | AnatomyStep | FlowStep | NestStep | WordsStep | ShowStep | NoteStep | WebStep | DemoStep | SpotStep | SortStep | InspectStep | StudioStep | TextStep | PredictStep | QuizStep | FillStep | OrderStep | CodeStep | SimStep | OpenStep | AskStep | TermStep | ChatStep | DesignStep) & { id: string };

export interface Card { id: string; front: string; back: string }
export interface Lesson {
  id: string; line: string; n: number; title: string; goal: string; min: number; needs: string[]; capstone: boolean; checkpoint?: boolean; /** Written in parts with one idea each. */ v?: number;
  steps: Step[]; cards: Card[];
  /** Where the facts come from: publisher, page, address. */
  sources?: [string, string, string][];
}

/** A longer build in milestones. 'capstone' projects take hours; 'challenge' ones are a single screen, like a front-end interview. */
export interface Milestone { title: string; brief: string; tests: string; names: string[]; hints: string[]; solution: Files; wrong: { files: Files; note: string }[]; why: string; fields?: PieceField[]; checks?: { text: string; why: string }[] }
/** A question, a link or a picture to keep, in one stage of a portfolio piece. With a heading, it goes into the case study. */
export interface PieceField { kind: 'text' | 'link' | 'picture'; key: string; label: string; head?: string; help: string; min?: number }
export interface Project { id: string; kind: 'capstone' | 'challenge' | 'portfolio'; subjects?: { title: string; text: string }[]; title: string; pitch: string; line: string; kit: Kit | Lang | 'design'; level: 1 | 2 | 3; hours: number; skills: string[]; needs: string[]; intro: string; files: Files; open: string; locked: string[]; goal: boolean; url?: string; milestones: Milestone[]; stretch: string }
export interface ProjectMeta { id: string; kind: Project['kind']; title: string; pitch: string; line: string; kit: string; level: 1 | 2 | 3; hours: number; skills: string[]; milestones: number; shot?: boolean }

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
  cases: ProblemCase[]; show?: ShowStep;
}

export interface LessonMeta { id: string; line: string; n: number; title: string; goal: string; min: number; needs: string[]; capstone: boolean; checkpoint?: boolean; activities: number }
export interface ProblemMeta { id: string; title: string; pattern: string; level: 1 | 2 | 3; core: boolean; lesson?: string }
export interface LineDef { id: string; name: string; short: string; color: string; dark: string; about: string; terminus: string; area: string; level: 1 | 2 | 3; /** Rebuilt in depth: the checker expects full explanations. */ deep?: boolean; /** Lessons in a rebuilt course that still wait for their turn. */ later?: string[]; units: { name: string; about: string; lessons: string[] }[] }
/** `knows`: lessons this route expects you to have already, so they're neither on it nor missing. */
export interface RouteDef { id: string; name: string; about: string; stops: string[]; basis: string; knows?: string[]; /** A long route in stages, each with something you can do at the end. Its stops are those of its stages. */ stages?: StageDef[] }
/** `can`: what you're able to do afterwards. `build`: projects that use it. */
export interface StageDef { name: string; can: string; stops: string[]; build?: string[] }
/** Two courses that belong together. With `first`, the one it comes from has to be learned before the other. */
export interface LinkDef { from: string; to: string; first?: boolean; /** Any course of its kind will do, this is just the one we'd start with. */ any?: boolean; why: string }
export interface SearchDoc { id: string; kind: 'lesson' | 'problem' | 'question' | 'project'; title: string; text: string }
export interface ContentIndex { lines: LineDef[]; lessons: LessonMeta[]; problems: ProblemMeta[]; routes: RouteDef[]; links: LinkDef[]; cards: { id: string; lesson: string }[]; projects: ProjectMeta[]; areas: { id: string; name: string; about: string }[]; built: string }

/** Front and back of every review card, by id. */
export type CardText = Record<string, [string, string]>;
