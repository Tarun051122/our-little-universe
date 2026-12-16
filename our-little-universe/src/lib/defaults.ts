import type { UniverseConfig } from '@/types/universe';

export function createBlankUniverseTemplate(id = '', gamePassword = ''): UniverseConfig {
  const now = new Date().toISOString();
  return {
    id,
    title: 'OUR LITTLE UNIVERSE ❤️',
    theme: 'rose-pink',
    gamePassword,
    welcomeHeading: 'Hey, My Favourite Person ❤️',
    welcomeSubtext:
      'I have created a little adventure for you. Five levels, five surprises, and one very special question at the end.',
    bgMusicUrl: null,
    level1: {
      photoUrl: '/defaults/couple-1.svg',
      photoRatio: 'auto',
      heading: 'Tap 5 Floating Hearts',
      instruction: 'Just tap the glowing hearts as they float up to unlock your first surprise!',
      caption: 'Every beautiful story starts with a little moment. Ours is my favourite.',
      targetHearts: 5,
    },
    level2: {
      puzzlePhotoUrl: '/defaults/couple-puzzle.svg',
      galleryPhotos: [
        '/defaults/couple-1.svg',
        '/defaults/couple-2.svg',
        '/defaults/couple-3.svg',
      ],
      photoRatio: 'auto',
      heading: 'Match All Love Pairs',
      pairCount: 4,
      caption: 'Some moments become memories. Some memories become forever.',
    },
    level3: {
      questions: [
        {
          id: 'q1',
          question: 'What is my favourite thing about you?',
          options: [
            'Your magical smile & laugh',
            'The way you care so deeply',
            'Everything about you',
            'Your adorable sleepy face',
          ],
          correctIndex: 2,
        },
        {
          id: 'q2',
          question: 'Who started talking first?',
          options: [
            'Me, obviously!',
            'You did!',
            'We both texted at the exact same time',
            'Destiny arranged it',
          ],
          correctIndex: 0,
        },
        {
          id: 'q3',
          question: 'What makes our moments special?',
          options: [
            'Even silence feels warm with you',
            'Our inside jokes nobody else gets',
            'How time flies when we are together',
            'All of the above ❤️',
          ],
          correctIndex: 3,
        },
        {
          id: 'q4',
          question: 'What is our favourite memory together?',
          options: [
            'Our late-night endless talks',
            'Our first spontaneous date',
            'Laughing until our cheeks hurt',
            'Every single one with you',
          ],
          correctIndex: 3,
        },
        {
          id: 'q5',
          question: 'How much do I love you?',
          options: [
            'To the moon and back',
            'More than words can ever say',
            'Across every little universe',
            'Infinitely & always ❤️',
          ],
          correctIndex: 3,
        },
      ],
      videoUrl: '',
      caption: 'Every little detail about us is special to me.',
    },
    level4: {
      secretWord: 'FOREVER',
      hint: 'How long I want to hold your hand ❤️',
      audioUrl: '',
      letterTitle: 'To My Favourite Soul,',
      letterBody:
        'From the moment you walked into my life, every ordinary day turned into magic. Thank you for being my safe place, my brightest smile, and my greatest adventure. No matter where life takes us, my heart will always choose you.',
    },
    level5: {
      proposalIntro: 'After all these little adventures, there is just one thing I want to ask you...',
      proposalQuestion: 'Will you be the most beautiful part of my forever? ❤️',
      proposalSubQuestion: 'Will You Be Mine?',
      finalLoveMessage:
        'You just made me the happiest person in the entire universe! Here is to our forever, hand in hand, heart to heart. I love you endlessly! ❤️✨',
    },
    createdAt: now,
    updatedAt: now,
  };
}
