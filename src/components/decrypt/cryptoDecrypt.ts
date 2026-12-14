// cryptoDecrypt.ts
export async function decryptText(encryptedJson: string) {
  const decoder = new TextDecoder();

  const { cipher, iv, key } = JSON.parse(encryptedJson);

  // Convert base64 → Uint8Array
  const cipherBytes = Uint8Array.from(atob(cipher), c => c.charCodeAt(0));
  const ivBytes = Uint8Array.from(atob(iv), c => c.charCodeAt(0));
  const keyBytes = Uint8Array.from(atob(key), c => c.charCodeAt(0));

  // Import AES-GCM key
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "AES-GCM" },
    false,
    ["decrypt"]
  );

  // Decrypt
  const decryptedBuffer = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: ivBytes },
    cryptoKey,
    cipherBytes
  );

  return decoder.decode(decryptedBuffer);
}

export async function decryptPayload(payload: Record<string, any>) {
  const decrypted: Record<string, any> = {};

  for (const field of Object.keys(payload)) {
    const value = payload[field];

    // Skip null / empty
    if (!value || typeof value !== "string") {
      decrypted[field] = value;
      continue;
    }

    // Try checking if the value is valid encrypted JSON
    let parsed;
    try {
      parsed = JSON.parse(value);

      // Must contain cipher, iv, key
      if (!parsed.cipher || !parsed.iv || !parsed.key) {
        // Not encrypted → return as plain text
        decrypted[field] = value;
        continue;
      }
    } catch {
      // Value is plain text (not encrypted JSON)
      decrypted[field] = value;
      continue;
    }

    // Encrypted → decrypt
    decrypted[field] = await decryptText(value);
  }

  return decrypted;
}

