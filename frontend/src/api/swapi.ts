

export async function swapiFetch<T>(endpoint: string): Promise<T> {
  const res = await fetch(`https://swapi.dev/api/${endpoint}`);
  if (!res.ok) throw new Error("SWAPI fetch failed");
  return res.json();
}
