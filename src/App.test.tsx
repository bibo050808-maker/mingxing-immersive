import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { App } from "./App";

vi.mock("./visuals/CelestialScene", () => ({
  CelestialScene: () => <div data-testid="celestial-scene" />,
}));

async function enterIdentity() {
  const user = userEvent.setup();
  render(<App divinationDuration={0} />);
  await user.click(screen.getByRole("button", { name: "踏入星门" }));
  return user;
}

describe("App experience", () => {
  it("completes the three questions and reveals the matching destiny star", async () => {
    const user = await enterIdentity();
    await user.type(screen.getByLabelText("你的称呼"), "长安");
    await user.click(screen.getByRole("button", { name: "校准星轨" }));

    await user.click(
      screen.getByRole("button", { name: /掌心未熄的火种/ }),
    );
    await user.click(screen.getByRole("button", { name: "下一问" }));

    await user.click(
      screen.getByRole("button", { name: /照亮后来者的一点余火/ }),
    );
    await user.click(screen.getByRole("button", { name: "下一问" }));

    await user.click(
      screen.getByRole("button", { name: /独自穿过，替众人探路/ }),
    );
    await user.click(screen.getByRole("button", { name: "开启演算" }));

    expect(
      await screen.findByRole("heading", { name: "赤曜" }),
    ).toBeInTheDocument();
    expect(screen.getByText("焚夜为昼")).toBeInTheDocument();
    expect(screen.getByText(/长安，你的命星已显形/)).toBeInTheDocument();
  });

  it("shows a helpful nickname validation message", async () => {
    const user = await enterIdentity();

    await user.click(screen.getByRole("button", { name: "校准星轨" }));

    expect(
      screen.getByText("请留下一个称呼，再让星河回应你。"),
    ).toBeInTheDocument();
  });

  it("lets the user return to the prior question and change an answer", async () => {
    const user = await enterIdentity();
    await user.type(screen.getByLabelText("你的称呼"), "旅人");
    await user.click(screen.getByRole("button", { name: "校准星轨" }));
    await user.click(
      screen.getByRole("button", { name: /掌心未熄的火种/ }),
    );
    await user.click(screen.getByRole("button", { name: "下一问" }));

    await user.click(screen.getByRole("button", { name: "返回上一问" }));

    expect(
      screen.getByRole("heading", { name: "无月之夜，你先看见什么？" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /掌心未熄的火种/ }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("restarts the ritual without retaining personal data", async () => {
    const user = await enterIdentity();
    await user.type(screen.getByLabelText("你的称呼"), "长安");
    await user.click(screen.getByRole("button", { name: "校准星轨" }));
    for (const option of [
      "掌心未熄的火种",
      "一页尚未落笔的空白",
      "等待同行者，一同抵达",
    ]) {
      await user.click(screen.getByRole("button", { name: new RegExp(option) }));
      await user.click(
        screen.getByRole("button", {
          name: option === "等待同行者，一同抵达" ? "开启演算" : "下一问",
        }),
      );
    }

    await screen.findByText(/你的命星已显形/);
    await user.click(screen.getByRole("button", { name: "重新问星" }));

    expect(
      screen.getByRole("button", { name: "踏入星门" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("长安")).not.toBeInTheDocument();
  });

  it("always shows the entertainment disclaimer", () => {
    render(<App />);
    expect(
      screen.getByText("仅供娱乐与自我探索，不构成现实决策建议"),
    ).toBeInTheDocument();
  });

  it("uses all six real destiny emblems as the hero constellation", () => {
    const { container } = render(<App />);
    const emblems = container.querySelectorAll(".hero-constellation img");

    expect(emblems).toHaveLength(6);
    for (const emblem of emblems) {
      expect(emblem.getAttribute("src")).toMatch(
        /^\/assets\/emblems\/.+\.png$/,
      );
    }
  });

  it("does not allow WebGL effects to be forced on in static fallback mode", () => {
    render(<App />);

    expect(
      screen.getByRole("button", { name: "切换简约动效" }),
    ).toBeDisabled();
  });
});
