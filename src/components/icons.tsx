import type { LucideProps } from 'lucide-react';
import {
  Circle,
  Feather,
  Swords,
  Trophy,
  Volleyball,
} from 'lucide-react';

const CricketIcon = (props: LucideProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
    <path d="m22 22-4-4" />
    <path d="m15.5 15.5 1 1" />
    <path d="m14 18 2 2" />
    <path d="m2 22 4-4" />
    <path d="m8.5 15.5-1 1" />
    <path d="m10 18-2 2" />
  </svg>
);

const FootballIcon = (props: LucideProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <circle cx="12" cy="12" r="10" />
    <path d="m16.3 7.6-1.8 4.4-3-3-3 3-1.8-4.4" />
    <path d="M8.2 16.3l3.5-3.5 3.5 3.5" />
    <path d="M7.7 7.6l1.8 4.4 1-1" />
    <path d="m14.5 12.9 1.8-4.4" />
  </svg>
);

const GolfIcon = (props: LucideProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <circle cx="12" cy="12" r="10" />
    <path d="M12 2a5 5 0 0 0-5 5c0 4.42 5 11 5 11s5-6.58 5-11a5 5 0 0 0-5-5z" />
    <circle cx="12" cy="7" r="1" />
  </svg>
);


export const Icons = {
  Carrom: (props: LucideProps) => <Circle {...props} />,
  Chess: (props: LucideProps) => <Swords {...props} />,
  Volleyball: (props: LucideProps) => <Volleyball {...props} />,
  Badminton: (props: LucideProps) => <Feather {...props} />,
  Cricket: (props: LucideProps) => <CricketIcon {...props} />,
  "Executive Golf": (props: LucideProps) => <GolfIcon {...props} />,
  Football: (props: LucideProps) => <FootballIcon {...props} />,
  TT: (props: LucideProps) => <Trophy {...props} />,
};
