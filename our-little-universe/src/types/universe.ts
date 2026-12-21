export type PhotoRatio = 'auto' | 'square' | 'portrait' | 'landscape';

export type ThemeId =
  | 'rose-pink'
  | 'lavender-dream'
  | 'midnight-stars'
  | 'golden-sunset'
  | 'crimson-velvet'
  | 'mint-blossom';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface UniverseConfig {
  id: string;
  title: string;
  theme?: ThemeId;
  gamePassword: string;
  welcomeHeading: string;
  welcomeSubtext: string;
  bgMusicUrl: string | null;
  level1: {
    photoUrl: string;
    photoRatio?: PhotoRatio;
    heading?: string;
    instruction?: string;
    caption: string;
    targetHearts: number;
  };
  level2: {
    puzzlePhotoUrl: string;
    galleryPhotos: string[];
    photoRatio?: PhotoRatio;
    heading?: string;
    pairCount?: number;
    caption: string;
  };
  level3: {
    questions: QuizQuestion[];
    videoUrl: string;
    caption: string;
  };
  level4: {
    secretWord: string;
    hint: string;
    audioUrl: string;
    letterTitle: string;
    letterBody: string;
  };
  level5: {
    proposalIntro: string;
    proposalQuestion: string;
    proposalSubQuestion: string;
    finalLoveMessage: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface QuizAnswerRecord {
  questionId: string;
  question: string;
  selectedOption: string;
  correctOption: string;
  isCorrect: boolean;
}

export interface GameProgress {
  gameId: string;
  currentLevel: number; // 0 = welcome, 1..5 = levels, 6 = proposal, 7 = celebrated
  completedLevels: number[];
  accepted: boolean;
  quizAnswers?: QuizAnswerRecord[];
  quizCorrectCount?: number;
  quizWrongCount?: number;
  updatedAt: string;
}
