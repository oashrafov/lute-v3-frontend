import { use } from "react";
import { TermImageContext } from "../store/termImageContext";

export function useTermImageContext() {
  return use(TermImageContext);
}
