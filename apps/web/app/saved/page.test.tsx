import { beforeEach, describe, expect, test } from "bun:test";
import {
  authApi,
  captureRedirect,
  installServerMocks,
  prismaFake,
  resetAuthApi,
  resetPrismaFake,
  signedInSession,
} from "../../server/test-helpers";

installServerMocks();
const { default: SavedPage } = await import("./page");

beforeEach(() => {
  resetPrismaFake();
  resetAuthApi();
});

describe("/saved", () => {
  test("sends signed-out visitors to sign-in and back", async () => {
    expect(await captureRedirect(() => SavedPage())).toBe(
      "/sign-in?next=%2Fsaved",
    );
    expect(prismaFake.bookmark.findMany).not.toHaveBeenCalled();
  });

  test("lists only the session user's bookmarks", async () => {
    authApi.getSession.mockImplementation(async () => signedInSession);
    await SavedPage();
    const [args] = prismaFake.bookmark.findMany.mock.calls[0] ?? [];
    expect((args as { where: unknown }).where).toEqual({ userId: "user-1" });
  });
});

// ─── Notes ───────────────────────────────────────────────────────────────────

const { SavedNotes } = await import("../../features/notes/saved-notes");
const { NoteDrawer } = await import("../../features/notes/note-drawer");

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

const noteRow = {
  id: "n1",
  content: "Sort first, then two pointers.",
  createdAt: new Date("2026-11-30T09:00:00Z"),
  updatedAt: new Date("2026-12-01T09:00:00Z"),
  problem: {
    id: "p1",
    title: "3Sum",
    link: null,
    difficulty: "MEDIUM",
    topic: {
      id: "t1",
      slug: "two-pointers",
      title: "Two Pointers",
      subject: {
        slug: "arrays",
        title: "Arrays",
        sheet: { slug: "dsa-placement-sheet", title: "DSA Placement Sheet" },
      },
    },
  },
};

describe("/saved notes", () => {
  test("signed-out visitors never reach any notes", async () => {
    await captureRedirect(() => SavedPage());
    expect(prismaFake.problemNote.findMany).not.toHaveBeenCalled();
  });

  test("lists only the session user's notes, alongside the drawer", async () => {
    authApi.getSession.mockImplementation(async () => signedInSession);
    const tree = await SavedPage();
    const [args] = prismaFake.problemNote.findMany.mock.calls[0] ?? [];
    expect((args as { where: unknown }).where).toEqual({ userId: "user-1" });
    expect(findElement(tree, SavedNotes)?.props.items).toEqual([]);
    expect(findElement(tree, NoteDrawer)).toBeTruthy();
  });

  test("a note shows even when its problem isn't bookmarked", async () => {
    authApi.getSession.mockImplementation(async () => signedInSession);
    prismaFake.bookmark.findMany.mockImplementation(async () => []);
    prismaFake.problemNote.findMany.mockImplementation(async () => [noteRow]);
    const tree = await SavedPage();
    const items = findElement(tree, SavedNotes)?.props.items as {
      problem: { id: string };
      preview: string;
      href: string;
    }[];
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      problem: { id: "p1" },
      preview: "Sort first, then two pointers.",
      href: "/sheets/dsa-placement-sheet?open=arrays#two-pointers",
    });
  });
});
