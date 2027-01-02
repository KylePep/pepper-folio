export type ShareData = { title: string; text: string; url: string };
export type ShareResult = "shared" | "copied" | "cancelled" | "failed";

/**
 * Opens the native share sheet (Web Share API) when the browser has one.
 * Otherwise it copies the url to the clipboard. Closing the share sheet returns
 * "cancelled" and does not fall through to a copy.
 */
export async function shareLink(data: ShareData, nav: Navigator = navigator): Promise<ShareResult> {
  if (typeof nav.share === "function") {
    try {
      await nav.share(data);
      return "shared";
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return "cancelled";
      // Any other failure (e.g. NotAllowedError): try the clipboard instead.
    }
  }
  try {
    await nav.clipboard.writeText(data.url);
    return "copied";
  } catch {
    return "failed";
  }
}
