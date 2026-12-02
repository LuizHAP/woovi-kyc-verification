import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { LivenessState } from "@/lib/liveness";
import { LivenessGuide } from "./liveness-guide";

const state = (overrides: Partial<LivenessState>): LivenessState => ({
  phase: "positioning",
  challenges: ["left", "blink", "smile"],
  index: 0,
  placement: "none",
  countdown: null,
  remainingMs: null,
  failure: null,
  ...overrides,
});

const meta = {
  title: "KYC/Liveness guide",
  component: LivenessGuide,
  decorators: [
    (Story) => (
      <div className="relative aspect-[9/10] w-full max-w-sm overflow-hidden rounded-xl bg-neutral-900">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          "Overlay drawn on the selfie camera during the live check: face oval, instruction banner, countdown, head-turn meter, progress dots and time bar. The current instruction is also announced in a status region.",
      },
    },
  },
  args: { status: "ready", state: null, reading: null },
} satisfies Meta<typeof LivenessGuide>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = { args: { status: "loading" } };
export const Positioning: Story = { args: { state: state({ placement: "none" }) } };
export const OffCenter: Story = { args: { state: state({ placement: "off-center" }) } };
export const Countdown: Story = { args: { state: state({ phase: "countdown", placement: "ok", countdown: 3 }) } };
export const TurnLeft: Story = {
  args: {
    state: state({ phase: "challenge", placement: "ok", remainingMs: 5600 }),
    reading: { faces: 1, face: { cx: 0.5, cy: 0.45, width: 0.45, yaw: 0.44, blink: 0, smile: 0, jaw: 0 } },
  },
};
export const LookStraight: Story = { args: { state: state({ phase: "reset", placement: "ok", index: 1, remainingMs: 7000 }) } };
export const Passed: Story = { args: { state: state({ phase: "passed", placement: "ok", index: 3 }) } };
export const TimedOut: Story = { args: { state: state({ phase: "failed", placement: "ok", failure: { reason: "timeout", challenge: "left" } }) } };
