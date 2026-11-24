/**
 * Fisher–Yates shuffle — xáo trộn ngẫu nhiên (không quy luật) một bản sao của
 * mảng đầu vào; mảng gốc không bị sửa đổi.
 */
export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
