import "server-only";
import { randomBytes, createHash } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./db";
const COOKIE = "fatemie_session";
const hash = (token: string) => createHash("sha256").update(token).digest("hex");
export async function currentStudent() {
 const token = (await cookies()).get(COOKIE)?.value;
 if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
 const session = await db.session.findUnique({ where: { tokenHash: hash(token) }, include: { student: { include: { grades: { orderBy: { position: "asc" } } } } } });
 if (!session || session.expiresAt <= new Date()) return null;
 return session.student;
}
export async function createSession(studentId: string) {
 const jar = await cookies();
 const old = jar.get(COOKIE)?.value;
 if (old) await db.session.deleteMany({ where: { tokenHash: hash(old) } });
 const token = randomBytes(32).toString("hex");
 const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000);
 await db.session.create({ data: { tokenHash: hash(token), studentId, expiresAt } });
 jar.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: expiresAt });
}
export async function deleteSession() {
 const jar = await cookies();
 const token = jar.get(COOKIE)?.value;
 if (token) await db.session.deleteMany({ where: { tokenHash: hash(token) } });
 jar.delete(COOKIE);
}
