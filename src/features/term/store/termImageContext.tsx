import { createContext, useMemo, useRef, type ReactNode } from "react";

type ImageSetter = (filename: string) => void;
type Unregister = () => void;

interface TermImageContextValue {
  setImage: ImageSetter;
  registerImageSetter: (setter: ImageSetter) => Unregister;
}

const TermImageContext = createContext<TermImageContextValue | null>(null);

function TermImageProvider({ children }: { children: ReactNode }) {
  const setterRef = useRef<ImageSetter | null>(null);

  const value = useMemo<TermImageContextValue>(
    () => ({
      setImage: (filename) => setterRef.current?.(filename),
      registerImageSetter: (setter) => {
        setterRef.current = setter;
        return () => {
          if (setterRef.current === setter) setterRef.current = null;
        };
      },
    }),
    []
  );

  return <TermImageContext value={value}>{children}</TermImageContext>;
}

export { TermImageProvider, TermImageContext };
