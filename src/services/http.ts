export async function fetchJson<T>(url: string): Promise<T> {
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`${resp.status} from ${new URL(url).host}`);
  return resp.json() as Promise<T>;
}
