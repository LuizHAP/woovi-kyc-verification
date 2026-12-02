import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "@/i18n/i18n-provider";
import type { FaceReading, LivenessState } from "@/lib/liveness";
import { LivenessGuide } from "./liveness-guide";

const base: LivenessState = {
  phase: "positioning",
  challenges: ["left", "blink", "smile"],
  index: 0,
  placement: "none",
  countdown: null,
  remainingMs: null,
  failure: null,
};
const reading: FaceReading = { faces: 1, face: { cx: 0.5, cy: 0.45, width: 0.4, yaw: 0.2, blink: 0, smile: 0, jaw: 0 } };

function show(state: Partial<LivenessState> | null, { status = "ready", face = reading }: { status?: "loading" | "ready"; face?: FaceReading | null } = {}) {
  return render(
    <I18nProvider>
      <div data-testid="stage">
        <LivenessGuide status={status} state={state && { ...base, ...state }} reading={face} />
      </div>
    </I18nProvider>,
  );
}

const announced = () => screen.getByRole("status");
const overlay = () => screen.getByTestId("liveness-overlay");

describe("LivenessGuide", () => {
  it("says the check is loading", () => {
    show(null, { status: "loading", face: null });
    expect(announced()).toHaveTextContent("Loading the live check…");
  });

  it("asks for the face before the first frame arrives", () => {
    show(null);
    expect(announced()).toHaveTextContent("Place your face inside the oval");
  });

  it.each([
    ["none", "Place your face inside the oval", "default"],
    ["far", "Move closer to the camera", "warning"],
    ["near", "Move back a little", "warning"],
    ["off-center", "Center your face in the oval", "warning"],
    ["ok", "Hold still…", "success"],
  ] as const)("guides the placement when it is %s", (placement, text, tone) => {
    show({ placement });
    expect(announced()).toHaveTextContent(text);
    expect(screen.getByTestId("liveness-oval")).toHaveAttribute("data-tone", tone);
  });

  it("counts down without announcing each number", () => {
    show({ phase: "countdown", placement: "ok", countdown: 2 });
    expect(announced()).toHaveTextContent("Get ready");
    expect(announced()).not.toHaveTextContent("2");
    expect(overlay()).toHaveTextContent("2");
  });

  it("shows the current challenge with its progress and the time left", () => {
    show({ phase: "challenge", placement: "ok", index: 1, remainingMs: 4000 });
    expect(announced()).toHaveTextContent("Challenge 2 of 3: Blink");
    expect(overlay()).toHaveTextContent("Blink");
    expect(overlay()).not.toHaveTextContent("Challenge 2 of 3");
    expect(screen.getByTestId("liveness-time")).toHaveStyle({ width: "50%" });
    expect(screen.getAllByTestId("liveness-dot").map((dot) => dot.dataset.state)).toEqual(["done", "current", "todo"]);
    expect(screen.queryByTestId("liveness-yaw")).not.toBeInTheDocument();
  });

  it("shows where the head is and the target zone during a turn", () => {
    show({ phase: "challenge", placement: "ok", remainingMs: 8000 });
    expect(screen.getByTestId("liveness-yaw-target")).toHaveStyle({ left: "0%", width: "35%" });
    expect(screen.getByTestId("liveness-yaw-head")).toHaveStyle({ left: "20%" });
  });

  it("places the target on the right for a right turn and centers the head without a reading", () => {
    show({ phase: "challenge", placement: "none", challenges: ["right", "blink", "smile"], remainingMs: 8000 }, { face: { faces: 0 } });
    expect(screen.getByTestId("liveness-yaw-target")).toHaveStyle({ left: "65%", width: "35%" });
    expect(screen.getByTestId("liveness-yaw-head")).toHaveStyle({ left: "50%" });
  });

  it("confirms a challenge and asks to look straight", () => {
    show({ phase: "reset", placement: "ok", index: 1, remainingMs: 6000 });
    expect(announced()).toHaveTextContent("Nice! Now look straight at the camera");
    expect(screen.getByTestId("liveness-check")).toBeInTheDocument();
  });

  it("announces a pass", () => {
    show({ phase: "passed", placement: "ok", index: 3 });
    expect(announced()).toHaveTextContent("Live check passed");
    expect(screen.getByTestId("liveness-time")).toHaveStyle({ width: "0%" });
  });

  it.each([
    [{ reason: "timeout", challenge: "smile" }, "Time ran out on: Smile"],
    [{ reason: "multipleFaces" }, "More than one face in view"],
    [{ reason: "notNeutral" }, "You didn't look back at the camera in time"],
  ] as const)("explains a failure (%j)", (failure, text) => {
    show({ phase: "failed", failure });
    expect(announced()).toHaveTextContent(text);
  });

  it("keeps the drawn overlay away from assistive technology", () => {
    show({ phase: "challenge", placement: "ok", remainingMs: 8000 });
    expect(overlay()).toHaveAttribute("aria-hidden", "true");
  });
});
