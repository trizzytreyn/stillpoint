export type TraditionId =
  | 'stoicism'
  | 'zen'
  | 'taoism'
  | 'process-relational'
  | (string & {});

export type QuestionType = 'single_choice' | 'scale' | 'chips' | 'ephemeral_note';

export type MicroPracticeType = 'breath_pacer' | 'control_sort' | 'release_gesture';

export interface QuestionOption {
  id: string;
  label: string;
  sublabel?: string;
  tags: string[];
  nextQuestionId?: string | null;
}

export interface ScaleConfig {
  minLabel: string;
  maxLabel: string;
  steps: 5;
  lowTags: string[];
  midTags: string[];
  highTags: string[];
  lowNextQuestionId?: string | null;
  midNextQuestionId?: string | null;
  highNextQuestionId?: string | null;
}

export interface QuestionNode {
  id: string;
  type: QuestionType;
  prompt: string;
  subtitle?: string;
  options?: QuestionOption[];
  maxSelections?: number;
  scale?: ScaleConfig;
  placeholder?: string;
  nextQuestionId?: string | null;
}

export interface BreathPattern {
  inhale: number;
  hold: number;
  exhale: number;
  cycles: number;
}

export interface MicroPracticeConfig {
  type: MicroPracticeType;
  title: string;
  instruction: string;
  durationSeconds: number;
  items?: string[];
  breathPattern?: BreathPattern;
}

export interface ReflectionOutcome {
  id: string;
  matchTags: string[];
  title: string;
  body: string;
  quote: {
    text: string;
    attribution: string;
  };
  practice: MicroPracticeConfig;
}

export interface TraditionPack {
  id: TraditionId;
  name: string;
  tagline: string;
  accentLight: string;
  accentDark: string;
  entryQuestionId: string;
  questions: Record<string, QuestionNode>;
  outcomes: ReflectionOutcome[];
  fallbackOutcomeId: string;
}

export interface QuestionAnswer {
  questionId: string;
  selectedOptionIds?: string[];
  scaleValue?: number; // 1..5
  noteText?: string;
  tags: string[];
}
