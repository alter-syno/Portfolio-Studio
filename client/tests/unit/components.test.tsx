import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ContentCurves,
  HeroOrbits,
  PropsOrbits,
  SpeakingOrbits,
} from "@/UI/Decorations/Orbits";
import { Reveal } from "@/UI/Decorations/Reveal";
import { ContentList } from "@/UI/Sections/ContentList";
import { ProjectList } from "@/UI/Sections/ProjectList";
import { TechStackList } from "@/UI/Sections/TechStackList";
import { CONTENT_ITEMS, TECH_STACK } from "@/Data";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Reveal", () => {
  it("reveals immediately when already inside or near the viewport on mount", () => {
    const { container } = render(
      <Reveal>
        <h2>About me</h2>
      </Reveal>
    );

    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper).toHaveClass("reveal", "is-in");
  });

  it("reveals via IntersectionObserver when initially below the viewport", () => {
    let observerCallback: IntersectionObserverCallback | null = null;
    const disconnect = vi.fn();

    class MockIntersectionObserver {
      constructor(cb: IntersectionObserverCallback) {
        observerCallback = cb;
      }
      observe = vi.fn();
      disconnect = disconnect;
      unobserve = vi.fn();
    }

    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      top: 2400,
      bottom: 2800,
      left: 0,
      right: 1000,
      width: 1000,
      height: 400,
      x: 0,
      y: 2400,
      toJSON: () => ({}),
    });

    const { container } = render(
      <Reveal>
        <h2>Writing & content</h2>
      </Reveal>
    );

    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper).not.toHaveClass("is-in");

    act(() => {
      observerCallback?.(
        [
          {
            isIntersecting: true,
            boundingClientRect: { top: 400 } as DOMRectReadOnly,
          } as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver
      );
    });

    expect(wrapper).toHaveClass("is-in");
    expect(disconnect).toHaveBeenCalled();
  });
});

describe("TechStackList", () => {
  it("shows all tech stack categories by default and filters between core stack and ai & infra", () => {
    const coreCount = TECH_STACK.filter((g) => g.group === "core").length;
    const aiInfraCount = TECH_STACK.filter(
      (g) => g.group === "ai-infra"
    ).length;

    render(<TechStackList />);
    expect(screen.getAllByRole("listitem")).toHaveLength(TECH_STACK.length);

    fireEvent.click(screen.getByRole("tab", { name: /core stack/i }));
    expect(screen.getAllByRole("listitem")).toHaveLength(coreCount);

    fireEvent.click(screen.getByRole("tab", { name: /ai & infra/i }));
    expect(screen.getAllByRole("listitem")).toHaveLength(aiInfraCount);
  });
});

describe("ContentList", () => {
  it("filters between all, articles, and videos and renders mobile thumbs", () => {
    const articlesCount = CONTENT_ITEMS.filter(
      (c) => c.kind === "article"
    ).length;
    const videosCount = CONTENT_ITEMS.filter((c) => c.kind === "video").length;

    const { container } = render(<ContentList />);
    expect(screen.getAllByRole("listitem")).toHaveLength(CONTENT_ITEMS.length);
    expect(
      container.querySelectorAll(".content-row > .content-mobile-thumb")
    ).toHaveLength(CONTENT_ITEMS.length);

    fireEvent.click(screen.getByRole("tab", { name: /articles/i }));
    expect(screen.getAllByRole("listitem")).toHaveLength(articlesCount);

    fireEvent.click(screen.getByRole("tab", { name: /videos/i }));
    expect(screen.getAllByRole("listitem")).toHaveLength(videosCount);
  });
});

describe("ProjectList", () => {
  it("renders the coming-soon empty state with GitHub link", () => {
    render(<ProjectList />);
    expect(
      screen.getByText(/Project section coming soon/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /View my GitHub/i })
    ).toBeInTheDocument();
  });
});

describe("Orbits", () => {
  it("renders drifting lines and staggered twinkling stars for all 4 orbit components", () => {
    const components = [
      <HeroOrbits key="hero" />,
      <PropsOrbits key="props" />,
      <SpeakingOrbits key="speaking" />,
      <ContentCurves key="content" />,
    ];

    for (const comp of components) {
      const { container, unmount } = render(comp);
      expect(container.querySelector(".orbits-lines")).toBeInTheDocument();
      const stars = container.querySelectorAll(".orbit-star-twinkle");
      expect(stars.length).toBeGreaterThanOrEqual(4);
      expect((stars[1] as HTMLElement).style.animationDelay).toBe("-0.9s");
      unmount();
    }
  });
});
