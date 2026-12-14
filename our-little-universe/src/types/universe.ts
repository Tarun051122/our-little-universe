export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface UniverseConfig {
  id: string;
  title: string;
  welcomeHeading: string;
  welcomeSubtext: string;
  bgMusicUrl: string | null;
  level1: {
    photoUrl: string;
    caption: string;
    targetHearts: number;
  };
  level2: {
    puzzlePhotoUrl: string;
    galleryPhotos: string[];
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

export interface GameProgress {
  gameId: string;
  currentLevel: number; // 0 = welcome, 1..5 = levels, 6 = proposal, 7 = celebrated
  completedLevels: number[];
  accepted: boolean;
  updatedAt: string;
}
