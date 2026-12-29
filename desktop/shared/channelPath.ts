// Channel URLs may contain a canonical decimal web ID or the API's opaque channel ID.
// Decode the lossless 18-byte form without rounding it through a JS Number.
export function channelPath(path: string): string | null {
  const match = /^\/(?:channels\/(?:(?:o_[\w-]{22}|[0-9]{44})\/)?|home\/c\/)(c_[\w-]{22}|[0-9]{44})\/?$/.exec(path);
  if (!match) return null;
  let id = match[1];
  if (!id.startsWith('c_')) {
    const hex = BigInt(id).toString(16);
    if (!/^1[0-9a-f]{36}$/.test(hex)) return null;
    id = Buffer.from(hex.slice(1), 'hex').toString('base64url');
    if (!id.startsWith('c_')) return null;
  }
  return '/home/c/' + id;
}
