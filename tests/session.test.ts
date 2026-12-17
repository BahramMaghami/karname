import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
const require = createRequire(import.meta.url);
function setup() {
 const writes: string[] = [];
 const jar = { get: () => ({ value: 'a'.repeat(64) }), set: () => writes.push('set'), delete: () => writes.push('delete') };
 const unavailable = async () => { throw new Error('Database unavailable'); };
 const db = { session: { findUnique: unavailable, deleteMany: unavailable, create: unavailable } };
 const exports: Record<string, (...args: string[]) => Promise<unknown>> = {};
 const code = ts.transpileModule(readFileSync('lib/session.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
 runInNewContext(code, { exports, require: (id: string) => id === 'server-only' ? {} : id === 'next/headers' ? { cookies: async () => jar } : id === './db' ? { db } : require(id) });
 return { api: exports, writes, db };
}
test('database outage returns no student instead of trapping the login page', async () => {
 const { api, writes } = setup();
 assert.equal(await api.currentStudent(), null);
 assert.deepEqual(writes, []);
});
test('logout clears browser cookie even when session revocation fails', async () => {
 const { api, writes } = setup();
 await api.deleteSession();
 assert.deepEqual(writes, ['delete']);
});
test('failed session creation never writes a login cookie', async () => {
 const { api, writes, db } = setup();
 db.session.deleteMany = async () => undefined as never;
 await assert.rejects(() => api.createSession('test-student'), /Database unavailable/);
 assert.deepEqual(writes, []);
});
