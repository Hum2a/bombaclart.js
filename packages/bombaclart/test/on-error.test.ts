import { describe, expect, it } from "vitest";
import { bombaclartOnError } from "../src/on-error.js";

describe("bombaclartOnError", () => {
  it("subscribes and unsubscribes from node failure events", () => {
    const exceptions = process.listenerCount("uncaughtException");
    const rejections = process.listenerCount("unhandledRejection");
    const off = bombaclartOnError({ sound: "question" });
    expect(process.listenerCount("uncaughtException")).toBe(exceptions + 1);
    expect(process.listenerCount("unhandledRejection")).toBe(rejections + 1);
    off();
    off();
    expect(process.listenerCount("uncaughtException")).toBe(exceptions);
    expect(process.listenerCount("unhandledRejection")).toBe(rejections);
  });
});
