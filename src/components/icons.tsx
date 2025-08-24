import type { LucideProps } from 'lucide-react';
import {
  Baseball,
  Circle,
  Feather,
  Footballs,
  Golf,
  Swords,
  Trophy,
  Volleyball,
} from 'lucide-react';

export const Icons = {
  Carrom: (props: LucideProps) => <Circle {...props} />,
  Chess: (props: LucideProps) => <Swords {...props} />,
  Volleyball: (props: LucideProps) => <Volleyball {...props} />,
  Badminton: (props: LucideProps) => <Feather {...props} />,
  Cricket: (props: LucideProps) => <Baseball {...props} />,
  Golf: (props: LucideProps) => <Golf {...props} />,
  Football: (props: LucideProps) => <Footballs {...props} />,
  TT: (props: LucideProps) => <Trophy {...props} />,
};
