export const getUserFacingNetworkMessage = (error: unknown): string => {
  if (error instanceof Error) {
    const name = error.name;
    const msg = error.message?.toLowerCase() ?? "";

    if (name === "AbortError" || msg.includes("aborted")) {
      return "The request took too long. Check your connection and try again.";
    }

    if (msg.includes("network request failed") || msg.includes("failed to fetch") || msg.includes("load failed")) {
      return "We could not reach the server. Check your connection and try again.";
    }

    if (error.message && error.message !== "Error" && !msg.includes("json")) {
      return error.message;
    }
  }

  if (typeof error === "string" && error.trim()) {
    return error.trim();
  }

  return "Something went wrong. Please try again.";
};
