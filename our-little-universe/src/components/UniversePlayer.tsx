'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import type { GameProgress, UniverseConfig } from '@/types/universe';
import RomanticBackground from './RomanticBackground';
import MusicPlayer from './MusicPlayer';
import ProgressTracker from './ProgressTracker';
import WelcomeScreen from './WelcomeScreen';
import Level1CatchHeart from './levels/Level1CatchHeart';
import Level2MemoryPuzzle from './levels/Level2MemoryPuzzle';
import Level3Quiz from './levels/Level3Quiz';
import Level4SecretWord from './levels/Level4SecretWord';
import Level5FinalHeart from './levels/Level5FinalHeart';
import ProposalScreen from './ProposalScreen';

interface UniversePlayerProps {
  universe: UniverseConfig;
  initialProgress: GameProgress;
}

export default function UniversePlayer({ universe, initialProgress }: UniversePlayerProps) {
  const [progress, setProgress] = useState<GameProgress>(initialProgress);
  const [musicOn, setMusicOn] = useState(false);

  useEffect(() => {
    document.title = universe.title || 'OUR LITTLE UNIVERSE ❤️';
  }, [universe.title]);

  const persistProgress = async (next: Partial<GameProgress>) => {
    const merged: GameProgress = {
      ...progress,
      ...next,
      updatedAt: new Date().toISOString(),
    };
    setProgress(merged);
    try {
      await fetch(`/api/progress/${universe.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(merged),
      });
    } catch {
      // Non-blocking
    }
  };

  const handleStart = () => {
    setMusicOn(true);
    persistProgress({ currentLevel: 1 });
  };

  const completeLevel = (level: number) => {
    const completed = Array.from(new Set([...progress.completedLevels, level]));
    persistProgress({
      completedLevels: completed,
      currentLevel: level + 1,
    });
  };

  const handleAcceptProposal = () => {
    persistProgress({
      accepted: true,
      currentLevel: 7,
    });
  };

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden pb-12">
      <RomanticBackground themeId={universe.theme} />
      <MusicPlayer
        musicUrl={universe.bgMusicUrl}
        musicOn={musicOn}
        onToggle={() => setMusicOn((prev) => !prev)}
      />

      {progress.currentLevel >= 1 && progress.currentLevel <= 5 && (
        <ProgressTracker
          currentLevel={progress.currentLevel}
          completedLevels={progress.completedLevels}
        />
      )}

      <AnimatePresence mode="wait">
        {progress.currentLevel === 0 && (
          <WelcomeScreen
            key="welcome"
            title={universe.title}
            heading={universe.welcomeHeading}
            subtext={universe.welcomeSubtext}
            onStart={handleStart}
          />
        )}

        {progress.currentLevel === 1 && (
          <Level1CatchHeart
            key="level1"
            photoUrl={universe.level1.photoUrl}
            photoRatio={universe.level1.photoRatio}
            heading={universe.level1.heading}
            instruction={universe.level1.instruction}
            caption={universe.level1.caption}
            targetHearts={universe.level1.targetHearts}
            onComplete={() => completeLevel(1)}
          />
        )}

        {progress.currentLevel === 2 && (
          <Level2MemoryPuzzle
            key="level2"
            puzzlePhotoUrl={universe.level2.puzzlePhotoUrl}
            galleryPhotos={universe.level2.galleryPhotos}
            photoRatio={universe.level2.photoRatio}
            heading={universe.level2.heading}
            pairCount={universe.level2.pairCount}
            caption={universe.level2.caption}
            onComplete={() => completeLevel(2)}
          />
        )}

        {progress.currentLevel === 3 && (
          <Level3Quiz
            key="level3"
            questions={universe.level3.questions}
            videoUrl={universe.level3.videoUrl}
            caption={universe.level3.caption}
            onQuizFinished={(quizAnswers, quizCorrectCount, quizWrongCount) => {
              void persistProgress({ quizAnswers, quizCorrectCount, quizWrongCount });
            }}
            onComplete={() => completeLevel(3)}
          />
        )}

        {progress.currentLevel === 4 && (
          <Level4SecretWord
            key="level4"
            secretWord={universe.level4.secretWord}
            hint={universe.level4.hint}
            audioUrl={universe.level4.audioUrl}
            letterTitle={universe.level4.letterTitle}
            letterBody={universe.level4.letterBody}
            onComplete={() => completeLevel(4)}
          />
        )}

        {progress.currentLevel === 5 && (
          <Level5FinalHeart key="level5" onComplete={() => completeLevel(5)} />
        )}

        {progress.currentLevel >= 6 && (
          <ProposalScreen
            key="proposal"
            intro={universe.level5.proposalIntro}
            question={universe.level5.proposalQuestion}
            subQuestion={universe.level5.proposalSubQuestion}
            finalMessage={universe.level5.finalLoveMessage}
            alreadyAccepted={progress.accepted}
            onAccept={handleAcceptProposal}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
