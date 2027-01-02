import { describe, expect, it, vi } from "vitest";
import { shareLink } from "./share";

const data = { title: "T", text: "X", url: "https://example.com/" };

describe("shareLink", () => {
  it("uses the native share sheet when available", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const writeText = vi.fn();
    const result = await shareLink(data, { share, clipboard: { writeText } } as unknown as Navigator);
    expect(result).toBe("shared");
    expect(share).toHaveBeenCalledWith(data);
    expect(writeText).not.toHaveBeenCalled();
  });

  it("treats a dismissed share sheet as cancelled, not an error", async () => {
    const share = vi.fn().mockRejectedValue(new DOMException("cancel", "AbortError"));
    const writeText = vi.fn();
    const result = await shareLink(data, { share, clipboard: { writeText } } as unknown as Navigator);
    expect(result).toBe("cancelled");
    expect(writeText).not.toHaveBeenCalled();
  });

  it("falls back to copying the url when share is missing", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const result = await shareLink(data, { clipboard: { writeText } } as unknown as Navigator);
    expect(result).toBe("copied");
    expect(writeText).toHaveBeenCalledWith(data.url);
  });

  it("falls back to copying when share fails for another reason", async () => {
    const share = vi.fn().mockRejectedValue(new DOMException("nope", "NotAllowedError"));
    const writeText = vi.fn().mockResolvedValue(undefined);
    const result = await shareLink(data, { share, clipboard: { writeText } } as unknown as Navigator);
    expect(result).toBe("copied");
  });

  it("reports failure when nothing works", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    const result = await shareLink(data, { clipboard: { writeText } } as unknown as Navigator);
    expect(result).toBe("failed");
  });
});
