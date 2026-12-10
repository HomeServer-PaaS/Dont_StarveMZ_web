import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, messageOf, setFavorite, type Content } from "./api";
import { loginPath } from "./loginPath";

/**
 * Tracks which contents are favorited, updating at once and undoing the change if saving fails.
 * Going to log in replaces the current page, so "back" afterwards does not revisit it twice.
 */
export function useFavorites(onProblem: (message: string) => void) {
  const router = useRouter();
  const [ids, setIds] = useState<ReadonlySet<number>>(new Set());

  function mark(contentId: number, favorite: boolean) {
    setIds((current) => {
      const next = new Set(current);
      if (favorite) next.add(contentId);
      else next.delete(contentId);
      return next;
    });
  }

  return {
    ids,
    replace(contents: Content[]) {
      setIds(new Set(contents.map(({ contentId }) => contentId)));
    },
    async toggle(contentId: number, authenticated: boolean) {
      if (!authenticated) {
        router.replace(loginPath());
        return;
      }
      const favorite = !ids.has(contentId);
      onProblem("");
      mark(contentId, favorite);
      try {
        await setFavorite(contentId, favorite);
      } catch (error) {
        mark(contentId, !favorite);
        if (error instanceof ApiError && error.status === 401) router.replace(loginPath());
        else onProblem(messageOf(error));
      }
    },
  };
}
