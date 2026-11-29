import "server-only";

import { prisma } from "@/lib/db";
import { hmac } from "@/lib/auth/request";

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const ATTEMPT_RETENTION_MS = 24 * 60 * 60 * 1000;

const LOGIN_IDENTIFIER_LIMIT = 5;
const LOGIN_IP_LIMIT = 20;

function loginIdentifierKey(identifier: string, ip: string): string {
  return hmac(`login:identifier:${identifier}:ip:${ip}`);
}

function loginIpKey(ip: string): string {
  return hmac(`login:ip:${ip}`);
}

async function cleanupOldAttempts(): Promise<void> {
  try {
    await prisma.authAttempt.deleteMany({
      where: { createdAt: { lt: new Date(Date.now() - ATTEMPT_RETENTION_MS) } },
    });
  } catch (error) {
    console.warn("Failed to cleanup old auth attempts:", error);
  }
}

export async function isLoginRateLimited(identifier: string, ip: string): Promise<boolean> {
  try {
    if (Math.random() < 0.1) {
      void cleanupOldAttempts();
    }

    const since = new Date(Date.now() - LOGIN_WINDOW_MS);
    const identifierKey = loginIdentifierKey(identifier, ip);
    const ipKey = loginIpKey(ip);

    const [identifierCount, ipCount] = await Promise.all([
      prisma.authAttempt.count({
        where: {
          action: "LOGIN",
          keyHash: identifierKey,
          createdAt: { gte: since },
        },
      }),
      prisma.authAttempt.count({
        where: {
          action: "LOGIN",
          keyHash: ipKey,
          createdAt: { gte: since },
        },
      }),
    ]);

    return identifierCount >= LOGIN_IDENTIFIER_LIMIT || ipCount >= LOGIN_IP_LIMIT;
  } catch (error) {
    console.error("Login rate limit check error:", error);
    return false;
  }
}

export async function recordLoginFailure(identifier: string, ip: string): Promise<void> {
  try {
    await prisma.authAttempt.createMany({
      data: [
        { action: "LOGIN", keyHash: loginIdentifierKey(identifier, ip) },
        { action: "LOGIN", keyHash: loginIpKey(ip) },
      ],
    });
  } catch (error) {
    console.error("Failed to record login failure:", error);
  }
}

export async function clearLoginFailures(identifier: string, ip: string): Promise<void> {
  try {
    await prisma.authAttempt.deleteMany({
      where: {
        action: "LOGIN",
        keyHash: loginIdentifierKey(identifier, ip),
      },
    });
  } catch (error) {
    console.error("Failed to clear login failures:", error);
  }
}

const MEMORY_UPLOAD_WINDOW_MS = 60 * 60 * 1000;
const MEMORY_UPLOAD_LIMIT = 30;

function memoryUploadKey(userId: string): string {
  return hmac(`memory-upload:user:${userId}`);
}

/**
 * Client video uploads are tokenized by our route handler. Count tokens per
 * admin so a compromised session cannot mint them without bound.
 */
export async function isMemoryUploadRateLimited(userId: string): Promise<boolean> {
  try {
    const count = await prisma.authAttempt.count({
      where: {
        action: "MEMORY_UPLOAD",
        keyHash: memoryUploadKey(userId),
        createdAt: { gte: new Date(Date.now() - MEMORY_UPLOAD_WINDOW_MS) },
      },
    });

    return count >= MEMORY_UPLOAD_LIMIT;
  } catch (error) {
    console.error("Memory upload rate limit check error:", error);

    return false;
  }
}

export async function recordMemoryUpload(userId: string): Promise<void> {
  try {
    await prisma.authAttempt.create({
      data: {
        action: "MEMORY_UPLOAD",
        keyHash: memoryUploadKey(userId),
      },
    });
  } catch (error) {
    console.error("Failed to record memory upload:", error);
  }
}

