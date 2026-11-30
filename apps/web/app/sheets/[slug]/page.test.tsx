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
const { SubjectList } = await import("../../../features/sheets/subject-list");

const params = (slug: string, search: Record<string, string> = {}) => ({
  params: Promise.resolve({ slug }),
  searchParams: Promise.resolve(search),
});

type Element = { type: unknown; props: Record<string, unknown> };

/** Depth-first search of a React element tree (no rendering needed). */
function findElement(node: unknown, type: unknown): Element | undefined {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findElement(child, type);
      if (found) return found;
    }
    return undefined;
  }
  if (!node || typeof node !== "object" || !("props" in node)) return undefined;
  const element = node as Element;
  if (element.type === type) return element;
  return findElement(element.props.children, type);
}

const subject = (slug: string) => ({
  id: slug,
  slug,
  title: slug,
  description: "",
  topics: [],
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

  test("?open= expands that subject (for roadmap deep links)", async () => {
    prismaFake.sheet.findUnique.mockImplementation(async () => ({
      ...sheet,
      subjects: [subject("arrays"), subject("graphs")],
    }));
    const open = async (search: Record<string, string>) =>
      findElement(
        await SheetPage(params("dsa-placement-sheet", search)),
        SubjectList,
      )?.props.defaultOpen;

    expect(await open({ open: "graphs" })).toEqual(["graphs"]);
    expect(await open({})).toEqual(["arrays"]);
    expect(await open({ open: "not-a-subject" })).toEqual(["arrays"]);
  });
});
