export type Section = "anime" | "movies";

/**
 * Which section a path belongs to. `null` means the page is shared (e.g. My List),
 * so the last selected section should be kept instead.
 */
export function sectionFromPath(pathname: string): Section | null {
  if (
    pathname === "/movies" ||
    pathname.startsWith("/movies/") ||
    pathname === "/series" ||
    pathname.startsWith("/series/") ||
    pathname.startsWith("/movie/")
  ) {
    return "movies";
  }

  // Neutral pages that exist in both sections.
  if (pathname === "/my-board" || pathname === "/settings" || pathname === "/dmca") {
    return null;
  }

  return "anime";
}
