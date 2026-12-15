import { createContext, useMemo, type ReactNode } from "react";
import type { BookAudio } from "#api/types";
import { useBookQuery } from "#book/hooks/useBookQuery";

type AudioData = BookAudio & { bookId: number };

const AudioDataContext = createContext<AudioData | null>(null);

function AudioDataProvider({ children }: { children: ReactNode }) {
  const { data } = useBookQuery();
  const audioData = useMemo(
    () => (data.audio ? { ...data.audio, bookId: data.id } : null),
    [data]
  );
  return (
    <AudioDataContext.Provider value={audioData}>
      {children}
    </AudioDataContext.Provider>
  );
}

export { AudioDataProvider, AudioDataContext };
