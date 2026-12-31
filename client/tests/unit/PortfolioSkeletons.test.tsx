import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  AboutPageSkeleton,
  ArticleDetailSkeleton,
  HomePageSkeleton,
  ListPageSkeleton,
  NextUpPageSkeleton,
  ProjectsPageSkeleton,
} from "@/UI/Skeletons/PortfolioSkeletons";
import {
  AdminCardsSkeleton,
  AdminTableSkeleton,
} from "@/UI/Skeletons/AdminSkeletons";

describe("Accurate Skeleton Loaders (zero spinners)", () => {
  it("renders accessible aria-busy skeletons for every public and admin view", () => {
    const { rerender } = render(<HomePageSkeleton />);
    expect(screen.getByLabelText("Loading portfolio home")).toHaveAttribute(
      "aria-busy",
      "true"
    );

    rerender(<AboutPageSkeleton />);
    expect(screen.getByLabelText("Loading about page")).toHaveAttribute(
      "aria-busy",
      "true"
    );

    rerender(<ListPageSkeleton rows={4} />);
    expect(screen.getByLabelText("Loading list page")).toHaveAttribute(
      "aria-busy",
      "true"
    );

    rerender(<ProjectsPageSkeleton />);
    expect(screen.getByLabelText("Loading projects")).toHaveAttribute(
      "aria-busy",
      "true"
    );

    rerender(<ArticleDetailSkeleton />);
    expect(screen.getByLabelText("Loading article")).toHaveAttribute(
      "aria-busy",
      "true"
    );

    rerender(<NextUpPageSkeleton />);
    expect(screen.getByLabelText("Loading learning track")).toHaveAttribute(
      "aria-busy",
      "true"
    );

    rerender(<AdminTableSkeleton rows={3} />);
    expect(screen.getByLabelText("Loading records")).toHaveAttribute(
      "aria-busy",
      "true"
    );

    rerender(<AdminCardsSkeleton count={2} />);
    expect(screen.getByLabelText("Loading admin accounts")).toHaveAttribute(
      "aria-busy",
      "true"
    );
  });
});
