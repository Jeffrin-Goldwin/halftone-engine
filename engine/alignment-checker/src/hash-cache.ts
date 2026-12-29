// Deterministic SHA-256 content hashing and file-backed JSON cache.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/** Canonical JSON serialization with sorted keys for deterministic hashing. */
export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return '[' + value.map((item) => stableStringify(item)).join(',') + ']';
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return (
    '{' +
    keys
      .map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`)
      .join(',') +
    '}'
  );
}

export function sha256Hex(input: string | Buffer): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}

export function hashContent(value: unknown): string {
  return sha256Hex(typeof value === 'string' ? value : stableStringify(value));
}

export function hashFileIfExists(filePath: string): string | null {
  if (!fs.existsSync(filePath)) return null;
  const buf = fs.readFileSync(filePath);
  return sha256Hex(buf);
}

export interface CacheEntry<T> {
  key: string;
  contentHash: string;
  createdAt: string;
  value: T;
}

export interface CacheStore {
  get<T>(namespace: string, key: string, expectedHash: string): T | null;
  set<T>(namespace: string, key: string, contentHash: string, value: T): void;
  clear(namespace?: string): void;
}

/** Zero-dependency file-backed cache store. */
export function createFileCacheStore(cacheDir: string): CacheStore {
  const safeName = (s: string) => s.replace(/[^a-zA-Z0-9._-]/g, '_');

  const getPath = (namespace: string, key: string) =>
    path.join(cacheDir, safeName(namespace), `${safeName(key)}.json`);

  return {
    get<T>(namespace: string, key: string, expectedHash: string): T | null {
      const fp = getPath(namespace, key);
      if (!fs.existsSync(fp)) return null;
      try {
        const raw = fs.readFileSync(fp, 'utf8');
        const parsed = JSON.parse(raw) as CacheEntry<T>;
        if (parsed.contentHash !== expectedHash) return null;
        return parsed.value;
      } catch {
        return null;
      }
    },

    set<T>(namespace: string, key: string, contentHash: string, value: T): void {
      const fp = getPath(namespace, key);
      fs.mkdirSync(path.dirname(fp), { recursive: true });
      const entry: CacheEntry<T> = {
        key,
        contentHash,
        createdAt: new Date().toISOString(),
        value,
      };
      fs.writeFileSync(fp, JSON.stringify(entry, null, 2), 'utf8');
    },

    clear(namespace?: string): void {
      const target = namespace ? path.join(cacheDir, safeName(namespace)) : cacheDir;
      if (fs.existsSync(target)) {
        fs.rmSync(target, { recursive: true, force: true });
      }
    },
  };
}

/** In-memory cache store useful for isolated unit tests. */
export function createMemoryCacheStore(): CacheStore {
  const map = new Map<string, CacheEntry<unknown>>();
  const fullKey = (ns: string, k: string) => `${ns}::${k}`;

  return {
    get<T>(namespace: string, key: string, expectedHash: string): T | null {
      const entry = map.get(fullKey(namespace, key));
      if (!entry || entry.contentHash !== expectedHash) return null;
      return entry.value as T;
    },

    set<T>(namespace: string, key: string, contentHash: string, value: T): void {
      map.set(fullKey(namespace, key), {
        key,
        contentHash,
        createdAt: new Date().toISOString(),
        value,
      });
    },

    clear(namespace?: string): void {
      if (!namespace) {
        map.clear();
        return;
      }
      const prefix = `${namespace}::`;
      for (const k of [...map.keys()]) {
        if (k.startsWith(prefix)) map.delete(k);
      }
    },
  };
}
