export const patience = 15_000;

export async function serverTime(): Promise<number | null> {
  try {
    const signal = AbortSignal.timeout(patience);
    const response = await fetch("/api/ping", { method: "HEAD", cache: "no-store", signal });
    return Number(response.headers.get("X-Server-Time")) || null;
  } catch {
    return null;
  }
}

export const canReach = async () => (await serverTime()) !== null;
