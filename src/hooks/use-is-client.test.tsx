import { renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { useIsClient } from "./use-is-client";

function Probe() {
  return <p>{useIsClient() ? "client" : "server"}</p>;
}

describe("useIsClient", () => {
  it("is true once rendered in the browser", () => {
    const { result, unmount } = renderHook(() => useIsClient());
    expect(result.current).toBe(true);
    unmount();
  });

  it("is false during server rendering", () => {
    expect(renderToString(<Probe />)).toContain("server");
  });
});
