export const resendSeconds = 60;

export function secondsLeft(sentAt: number, now: number) {
  return Math.min(resendSeconds, Math.max(0, Math.ceil(resendSeconds - (now - sentAt) / 1000)));
}

export function countdownDigits(seconds: number) {
  const rest = seconds % 60;
  return { minutes: Math.floor(seconds / 60), tens: Math.floor(rest / 10), units: rest % 10 };
}
