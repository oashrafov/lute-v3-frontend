import { cloneElement, type HTMLAttributes, type ReactElement } from "react";
import { Popover } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useQuery } from "@tanstack/react-query";
import { TermPopupContent } from "./components/TermPopupContent/TermPopupContent";
import { query } from "#term/api/queries";

interface TermPopupProps {
  id: number;
  children: ReactElement<HTMLAttributes<HTMLElement>>;
}

export function TermPopup({ children, id }: TermPopupProps) {
  const [opened, { close, open }] = useDisclosure(false);
  // Null when the term has nothing to show.
  const { data: popupData } = useQuery({ ...query.popup(id), enabled: opened });

  const textitem = cloneElement(children, {
    onMouseEnter: open,
    onMouseLeave: close,
    onContextMenu: close,
  });

  return (
    <Popover
      position="bottom"
      middlewares={{ flip: { fallbackPlacements: ["top", "right", "left"] } }}
      transitionProps={{
        duration: 150,
        transition: "fade-up",
        enterDelay: 50,
        exitDelay: 0,
      }}
      floatingStrategy="fixed"
      withArrow
      shadow="md"
      opened={opened}>
      <Popover.Target>{textitem}</Popover.Target>
      <Popover.Dropdown hidden={!popupData} style={{ pointerEvents: "none" }}>
        {popupData && <TermPopupContent data={popupData} />}
      </Popover.Dropdown>
    </Popover>
  );
}
