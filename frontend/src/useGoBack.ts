import { useLocation, useNavigate } from "react-router";

/**
 * Links into a page below another one carry this state. It tells that going
 * back in the history leads to the page above, at its old scroll position.
 */
export const fromParent = { fromParent: true };

/** Goes to the page above, through the history when possible. */
export function useGoBack(parentPath: string) {
  const { state } = useLocation();
  const navigate = useNavigate();
  return () => (state?.fromParent ? navigate(-1) : navigate(parentPath));
}
