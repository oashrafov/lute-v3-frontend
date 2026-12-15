import type { ComponentPropsWithRef } from "react";
import { ActionIcon } from "@mantine/core";
import { IconChevronDown } from "@tabler/icons-react";

export function PlayerMenuButton(props: ComponentPropsWithRef<"button">) {
  return (
    <ActionIcon
      size={24}
      p={0}
      variant="transparent"
      styles={{
        root: { background: "transparent" },
      }}
      {...props}>
      <IconChevronDown />
    </ActionIcon>
  );
}
