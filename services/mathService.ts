import { Difficulty, Operation, MathProblem } from '../types';

export const generateProblem = (difficulty: Difficulty, operation: Operation): MathProblem => {
  let num1 = 0;
  let num2 = 0;
  let answer = 0;

  const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

  switch (difficulty) {
    case Difficulty.EASY:
      num1 = getRandomInt(1, 9);
      num2 = getRandomInt(1, 9);
      break;
    case Difficulty.MEDIUM:
      num1 = getRandomInt(10, 50);
      num2 = getRandomInt(2, 10);
      break;
    case Difficulty.HARD:
      num1 = getRandomInt(50, 100);
      num2 = getRandomInt(5, 20);
      break;
  }

  // Adjust logic based on operation to ensure clean numbers for kids
  switch (operation) {
    case Operation.ADD:
      answer = num1 + num2;
      break;
    case Operation.SUBTRACT:
      // Ensure result is positive
      if (num1 < num2) [num1, num2] = [num2, num1];
      answer = num1 - num2;
      break;
    case Operation.MULTIPLY:
      // Reduce difficulty slightly for multiplication
      if (difficulty === Difficulty.EASY) {
         num1 = getRandomInt(1, 5);
         num2 = getRandomInt(1, 5);
      } else if (difficulty === Difficulty.MEDIUM) {
         num1 = getRandomInt(2, 9);
         num2 = getRandomInt(2, 9);
      }
      answer = num1 * num2;
      break;
    case Operation.DIVIDE:
      // Generate multiplication first, then flip for clean division
      let m1 = getRandomInt(2, 9);
      let m2 = getRandomInt(2, 9);
      if (difficulty === Difficulty.HARD) {
         m1 = getRandomInt(5, 12);
         m2 = getRandomInt(5, 12);
      }
      answer = m1;
      num2 = m2;
      num1 = m1 * m2; 
      break;
  }

  return {
    num1,
    num2,
    operation,
    answer,
    id: Math.random().toString(36).substr(2, 9)
  };
};