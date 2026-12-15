import type { ComponentPropsWithRef } from "react";
import { ActionIcon } from "@mantine/core";
import type { TablerIcon } from "@tabler/icons-react";

export function PageActionButton({
  icon: Icon,
  ...rest
}: ComponentPropsWithRef<"button"> & { icon: TablerIcon }) {
  return (
    <ActionIcon
      size={24}
      {...rest}
      variant="transparent"
      styles={{
        root: { border: "none", backgroundColor: "transparent" },
      }}>
      <Icon />
    </ActionIcon>
  );
}
