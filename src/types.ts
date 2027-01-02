export type Locale = 'he' | 'en';
export type Theme = 'hebrew' | 'english' | 'numbers' | 'play';
export interface Choice { id: string; label: string; emoji?: string; image?: string; correct?: boolean }
export interface WordExample { audioId?: string; word: string; highlight: string; emoji?: string; image?: string }
export type ExerciseKind = 'introduce' | 'trace' | 'find' | 'match' | 'color' | 'select' | 'paint' | 'count' | 'arithmetic' | 'keypad' | 'build' | 'freeze' | 'puzzle' | 'typing' | 'handwrite' | 'number-shape' | 'trace-word' | 'tic-tac-toe' | 'four-in-a-row' | 'castle-defense' | 'egg-match' | 'logic' | 'kitchen';
export type LogicMode = 'pattern' | 'odd' | 'matrix' | 'transform';
export interface RoundSpeech { id?: string; text: string }
export interface Exercise {
  id: string;
  kind: ExerciseKind;
  instruction: string;
  speech?: string;
  audioId?: string;
  logicMode?: LogicMode;
  target?: string;
  examples?: WordExample[];
  choices?: Choice[];
  wordChoicePool?: Choice[];
  /** find: tap each occurrence of target in text */
  text?: string;
  /** trace: optional SVG path d strings in a 0 0 200 200 viewBox */
  strokes?: string[];
  traceCells?: { target: string; strokes: string[] }[];
  /** count/keypad: expected answer; arithmetic can derive it from operands */
  answer?: number;
  count?: number;
  emoji?: string;
  operation?: '+' | '-';
  responseMode?: 'choices' | 'keypad' | 'handwrite';
  operands?: [number, number];
  /** build: selectable letters; target is the intended word */
  letters?: string[];
  help?: string;
  typingMode?: 'find' | 'repeat';
  keyboardLocale?: 'he' | 'en' | 'numbers';
  targets?: string[];
  sequences?: string[];
}
export interface Lesson {
  id: string;
  theme: Theme;
  locale: Locale;
  title: string;
  subtitle: string;
  cover: string;
  color?: string;
  pages: Exercise[];
}
export interface CharacterAsset { id: string; name: string; src?: string; image?: string; path?: string; group?: string }
