import { headers } from "next/headers";
import { redirect } from "next/navigation";

export type ChatGPTUser = {
  displayName: string;
  email: string;
  fullName: string | null;
};

const CHATGPT_USER_EMAIL_HEADER = "oai-authenticated-user-email";
const CHATGPT_USER_FULL_NAME_HEADER = "oai-authenticated-user-full-name";
const CHATGPT_USER_FULL_NAME_ENCODING_HEADER =
  "oai-authenticated-user-full-name-encoding";
const CLOUDFLARE_ACCESS_EMAIL_HEADER =
  "cf-access-authenticated-user-email";
const PERCENT_ENCODED_UTF8 = "percent-encoded-utf-8";
const CLOUDFLARE_ACCESS_LOGOUT_PATH = "/cdn-cgi/access/logout";

export async function getChatGPTUser(): Promise<ChatGPTUser | null> {
  const requestHeaders = await headers();
  const chatGPTEmail = requestHeaders.get(CHATGPT_USER_EMAIL_HEADER);
  const cloudflareEmail = requestHeaders.get(CLOUDFLARE_ACCESS_EMAIL_HEADER);
  const email = chatGPTEmail ?? cloudflareEmail;
  if (!email) return null;

  const encodedFullName = requestHeaders.get(CHATGPT_USER_FULL_NAME_HEADER);
  const fullName =
    chatGPTEmail &&
    encodedFullName &&
    requestHeaders.get(CHATGPT_USER_FULL_NAME_ENCODING_HEADER) ===
      PERCENT_ENCODED_UTF8
      ? safeDecodeURIComponent(encodedFullName)
      : null;

  return {
    displayName: fullName ?? email,
    email,
    fullName,
  };
}

export async function requireChatGPTUser(
  returnTo: string,
): Promise<ChatGPTUser> {
  const user = await getChatGPTUser();
  if (user) return user;

  redirect(chatGPTSignInPath(returnTo));
}

export function chatGPTSignInPath(returnTo: string): string {
  // Cloudflare Access starts authentication when the visitor opens a protected
  // route, so the safe return path itself is the login entry point.
  return safeRelativeReturnPath(returnTo);
}

export function chatGPTSignOutPath(_returnTo = "/"): string {
  return CLOUDFLARE_ACCESS_LOGOUT_PATH;
}

function safeRelativeReturnPath(value: string): string {
  if (!value.startsWith("/") || value.startsWith("//")) return "/";

  let url: URL;
  try {
    url = new URL(value, "https://app.local");
  } catch {
    return "/";
  }
  if (url.origin !== "https://app.local") return "/";
  return `${url.pathname}${url.search}${url.hash}`;
}

function safeDecodeURIComponent(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}
