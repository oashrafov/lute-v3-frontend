import { useEffect } from "react";
import { closeDictPopup } from "#helpers/language";

/** Close the dictionary popup when the reader is left or the tab is closed. */
export function useCloseDictPopupOnLeave() {
  useEffect(() => {
    window.addEventListener("beforeunload", closeDictPopup);
    return () => {
      window.removeEventListener("beforeunload", closeDictPopup);
      closeDictPopup();
    };
  }, []);
}
