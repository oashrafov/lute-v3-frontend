import { DefaultView } from "../DefaultView/DefaultView";
import { EditView } from "../EditView/EditView";
import { FocusView } from "../FocusView/FocusView";
import { PlayerProvider } from "../common/Player/store/playerContext";
import { AudioDataProvider } from "../common/Player/store/audioDataContext";
import { usePrefetchPages } from "#book/hooks/usePrefetchPages";
import { useReaderHotkeys } from "#book/hooks/useReaderHotkeys";
import { useView } from "#book/hooks/useView";

export function BookView() {
  const { view } = useView();
  usePrefetchPages();
  useReaderHotkeys();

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
