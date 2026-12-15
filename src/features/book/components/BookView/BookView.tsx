import { DefaultView } from "../DefaultView/DefaultView";
import { EditView } from "../EditView/EditView";
import { FocusView } from "../FocusView/FocusView";
import { PlayerProvider } from "../common/Player/store/playerContext";
import { AudioDataProvider } from "../common/Player/store/audioDataContext";
import { useCloseDictPopupOnLeave } from "#book/hooks/useCloseDictPopupOnLeave";
import { usePrefetchPages } from "#book/hooks/usePrefetchPages";
import { useReaderHotkeys } from "#book/hooks/useReaderHotkeys";
import { useResetOnPageChange } from "#book/hooks/useResetOnPageChange";
import { useView } from "#book/hooks/useView";

export function BookView() {
  const { view } = useView();
  usePrefetchPages();
  useReaderHotkeys();
  useResetOnPageChange();
  useCloseDictPopupOnLeave();

  return (
    <>
      <PlayerProvider>
        <AudioDataProvider>
          {view === "default" && <DefaultView />}
          {view === "focus" && <FocusView />}
        </AudioDataProvider>
      </PlayerProvider>
      {view === "edit" && <EditView />}
    </>
  );
}
