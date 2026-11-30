import { beforeEach, describe, expect, test } from "bun:test";
import {
  authApi,
  installServerMocks,
  NotFoundSignal,
  prismaFake,
  resetAuthApi,
  resetPrismaFake,
} from "../../../server/test-helpers";

installServerMocks();
const { default: SheetPage, generateMetadata } = await import("./page");

const params = (slug: string) => ({
  params: Promise.resolve({ slug }),
  searchParams: Promise.resolve({}),
});

const sheet = {
  id: "s1",
  slug: "dsa-placement-sheet",
  title: "DSA Placement Sheet",
  description: "Core DSA.",
  subjects: [],
};

beforeEach(() => {
  resetPrismaFake();
  resetAuthApi();
});

describe("/sheets/[slug]", () => {
  test("responds 404 for an unknown slug", async () => {
    await expect(SheetPage(params("nope"))).rejects.toBeInstanceOf(
      NotFoundSignal,
    );
  });

  test("renders a known sheet without a session", async () => {
    prismaFake.sheet.findUnique.mockImplementation(async () => sheet);
    await expect(
      SheetPage(params("dsa-placement-sheet")),
    ).resolves.toBeTruthy();
    expect(authApi.getSession).not.toHaveBeenCalled();
  });

  test("uses the sheet for metadata, and a fallback when missing", async () => {
    prismaFake.sheet.findUnique.mockImplementation(async () => sheet);
    expect(await generateMetadata(params("dsa-placement-sheet"))).toEqual({
      title: "DSA Placement Sheet",
      description: "Core DSA.",
    });
    prismaFake.sheet.findUnique.mockImplementation(async () => null);
    expect(await generateMetadata(params("nope"))).toEqual({
      title: "Sheet not found",
    });
  });
});
