// Every page lives under its language: /fr, /en or /ar. Visitors without one
// get their last choice, then their browser's language, then French.
import { NextResponse, type NextRequest } from "next/server";
import { isLang, type Lang } from "./i18n/langs";

function preferred(request: NextRequest): Lang {
  const chosen = request.cookies.get("lang")?.value;
  if (isLang(chosen)) return chosen;
  const accepted = (request.headers.get("accept-language") ?? "").split(",").map((part) => part.trim().slice(0, 2).toLowerCase());
  return accepted.find(isLang) ?? "fr";
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isLang(pathname.split("/")[1])) return;
  const url = request.nextUrl.clone();
  url.pathname = `/${preferred(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

// Not for the API, Next.js files, or anything with an extension.
export const config = { matcher: ["/((?!api|_next|.*\\.).*)"] };
