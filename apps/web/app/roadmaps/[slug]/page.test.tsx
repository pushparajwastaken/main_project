import { beforeEach, describe, expect, test } from "bun:test";
import {
  authApi,
  installServerMocks,
  NotFoundSignal,
  prismaFake,
  resetAuthApi,
  resetPrismaFake,
  signedInSession,
} from "../../../server/test-helpers";

installServerMocks();
const { default: RoadmapPage, generateMetadata } = await import("./page");

const props = (slug: string) => ({
  params: Promise.resolve({ slug }),
  searchParams: Promise.resolve({}),
});

beforeEach(() => {
  resetPrismaFake();
  resetAuthApi();
});

describe("/roadmaps/[slug]", () => {
  test("responds 404 for an unknown slug", async () => {
    await expect(RoadmapPage(props("nope"))).rejects.toBeInstanceOf(
      NotFoundSignal,
    );
  });

  const roadmap = {
    slug: "dsa-roadmap",
    title: "DSA Roadmap",
    description: null,
    nodes: [
      {
        id: "n1",
        x: "0",
        y: "0",
        topic: {
          id: "t1",
          slug: "array-basics",
          title: "Array Basics",
          _count: { problems: 2 },
          subject: {
            slug: "arrays",
            title: "Arrays",
            sheet: { slug: "dsa" },
          },
        },
      },
    ],
    edges: [],
  };

  test("renders for signed-out visitors without reading any progress", async () => {
    prismaFake.roadmap.findUnique.mockImplementation(async () => roadmap);
    await expect(RoadmapPage(props("dsa-roadmap"))).resolves.toBeTruthy();
    expect(prismaFake.userProblemProgress.findMany).not.toHaveBeenCalled();
    expect(prismaFake.topic.findMany).not.toHaveBeenCalled();
  });

  test("loads topic progress for the session user", async () => {
    authApi.getSession.mockImplementation(async () => signedInSession);
    prismaFake.roadmap.findUnique.mockImplementation(async () => roadmap);
    await RoadmapPage(props("dsa-roadmap"));
    const args = prismaFake.userProblemProgress.findMany.mock.calls.at(
      -1,
    )?.[0] as {
      where: { userId: string };
    };
    expect(args.where.userId).toBe("user-1");
    const topicArgs = prismaFake.topic.findMany.mock.calls.at(-1)?.[0] as {
      where: { id: { in: string[] } };
    };
    expect(topicArgs.where.id.in).toEqual(["t1"]);
  });

  test("metadata", async () => {
    prismaFake.roadmap.findUnique.mockImplementation(async () => roadmap);
    expect(await generateMetadata(props("dsa-roadmap"))).toEqual({
      title: "DSA Roadmap",
      description: undefined,
    });
  });
});
