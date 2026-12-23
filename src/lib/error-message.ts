import axios from "axios";

export function getUserFacingError(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) return fallback;

  const status = error.response?.status;
  if (status === 429) return "You’ve made several requests. Wait a moment, then try again.";
  if (status === 401) return "Please sign in again to continue.";
  if (status !== undefined && status >= 500) return "The service is having trouble right now. Please try again shortly.";
  if (!error.response) return "We couldn’t connect. Check your internet connection and try again.";
  return fallback;
}
