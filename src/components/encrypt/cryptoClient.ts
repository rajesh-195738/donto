// cryptoClient.ts
export async function encryptText(text: string) {
  const encoder = new TextEncoder();

  const key = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt"]
  );

  const rawKey = new Uint8Array(await crypto.subtle.exportKey("raw", key));

  const iv = crypto.getRandomValues(new Uint8Array(12));

  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(text)
  );

  const cipher = btoa(String.fromCharCode(...new Uint8Array(encrypted)));

  return JSON.stringify({
    cipher,
    iv: btoa(String.fromCharCode(...iv)),
    key: btoa(String.fromCharCode(...rawKey)),
  });
}

export async function encryptPayload(payload: Record<string, any>) {
  const encrypted: Record<string, any> = {};

  for (const field of Object.keys(payload)) {
    const value = payload[field];

    if (value === null || value === undefined) {
      encrypted[field] = "";
      continue;
    }

    // Encrypt only strings
    encrypted[field] = await encryptText(String(value));
  }

  return encrypted;
}
