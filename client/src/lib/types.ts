export type Difficulty = 'easy' | 'medium' | 'hard';
export type Type = 'productive' | 'busy';
export type Assignee = 'me' | 'ai' | 'delegate';
export type Status = 'pending' | 'in-progress' | 'completed';

export interface Todo {
  id: string;
  title: string;
  description?: string;
  type: Type;
  difficulty: Difficulty;
  timeEstimate: number; // in minutes
  assignee: Assignee;
  status: Status;
  createdAt: string;
}
