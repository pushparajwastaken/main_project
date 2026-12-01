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
