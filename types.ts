export enum Difficulty {
  EASY = 'Fácil',
  MEDIUM = 'Medio',
  HARD = 'Difícil'
}

export enum Operation {
  ADD = '+',
  SUBTRACT = '-',
  MULTIPLY = 'x',
  DIVIDE = '÷'
}

export interface MathProblem {
  num1: number;
  num2: number;
  operation: Operation;
  answer: number;
  id: string;
}

export interface UserStats {
  score: number;
  streak: number;
  medals: number;
}

export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  CREATIVE = 'CREATIVE'
}

export type MascotState = 'idle' | 'happy' | 'sad' | 'thinking' | 'speaking';

// Gemini Types
export interface GenerationState {
  isLoading: boolean;
  error: string | null;
  result: string | null; // URL or text
}

export interface VideoConfig {
  aspectRatio: '16:9' | '9:16';
}

export interface ImageConfig {
    aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
}