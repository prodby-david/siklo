import { randomInt } from 'node:crypto';

export const shuffle = (array: number[]) => {
  let currentIndex = array.length;
  while (currentIndex !== 0) {
    const randomIndex = randomInt(currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex],
      array[currentIndex],
    ];
  }
  return array;
};
