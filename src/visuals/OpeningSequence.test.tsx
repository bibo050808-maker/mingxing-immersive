import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OpeningSequence } from "./OpeningSequence";

describe("OpeningSequence", () => {
  it("contains distinct cinematic beats instead of only stretched timing", () => {
    const { container } = render(
      <OpeningSequence tier="cinematic" onComplete={vi.fn()} />,
    );

    expect(container.querySelectorAll(".opening-sequence__meteor")).toHaveLength(
      9,
    );
    expect(container.querySelectorAll(".opening-sequence__omen")).toHaveLength(
      3,
    );
    expect(
      container.querySelectorAll(".opening-sequence__connection"),
    ).toHaveLength(6);
    expect(
      container.querySelectorAll(".opening-sequence__activation-ring"),
    ).toHaveLength(6);
    expect(container.querySelector(".opening-sequence__seal")).not.toBeNull();
    expect(
      container.querySelector(".opening-sequence__ink-wave"),
    ).not.toBeNull();
  });
});
