import { use } from "react";
import { ActiveTermContext } from "../store/activeTermContext";

export function useActiveTermContext() {
  const context = use(ActiveTermContext);

  if (!context) {
    throw new Error("Can't use outside of context");
  }

  return context;
}
