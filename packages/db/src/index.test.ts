import { expect, mock, test } from "bun:test";

// Capture what the shared client hands to the pg adapter, without connecting.
const adapterConfigs: unknown[] = [];
mock.module("@prisma/adapter-pg", () => ({
  PrismaPg: class {
    constructor(config: unknown) {
      adapterConfigs.push(config);
    }
  },
}));
mock.module("../generated/prisma/client", () => ({
  PrismaClient: class {
    constructor(readonly options: unknown) {}
  },
}));

const { prisma } = await import("./index");

test("the shared pool times out instead of waiting forever on a stalled database", () => {
  expect(prisma).toBeDefined();
  expect(adapterConfigs).toHaveLength(1);
  expect(adapterConfigs[0]).toMatchObject({
    connectionTimeoutMillis: 5_000,
    query_timeout: 15_000,
  });
});
