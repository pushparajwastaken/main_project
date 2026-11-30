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

  test("renders a known roadmap without a session", async () => {
    prismaFake.roadmap.findUnique.mockImplementation(async () => ({
      slug: "dsa-roadmap",
      title: "DSA Roadmap",
      description: null,
      nodes: [],
      edges: [],
    }));
    await expect(RoadmapPage(props("dsa-roadmap"))).resolves.toBeTruthy();
    expect(authApi.getSession).not.toHaveBeenCalled();
    expect(await generateMetadata(props("dsa-roadmap"))).toEqual({
      title: "DSA Roadmap",
      description: undefined,
    });
  });
});
