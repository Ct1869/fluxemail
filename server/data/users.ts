import type { User } from '../types';

export const users: User[] = [
  {
    id: 'user-1',
    email: 'demo@flux.email',
    name: 'Demo Flux',
    passwordHash: '$2b$10$CkigPoEtLFkClTfhBU1GqOxGRv/Nra.6Xz1e5lxa0cBqvny7uEU6y', // fluxpass
  },
  {
    id: 'user-2',
    email: 'team@flux.email',
    name: 'Flux Team',
    passwordHash: '$2b$10$a6qanJbAwCMAiUYN9NvUveOyd2ropfBnwX54UWLHzj1uONmJFoWI.', // fluxteam
  },
];
