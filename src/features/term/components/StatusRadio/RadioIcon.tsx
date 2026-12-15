import type { ReactNode } from "react";
import { Text } from "@mantine/core";

interface RadioIcon {
  label: ReactNode;
}

export function RadioIcon({ label, ...props }: RadioIcon) {
  return (
    <Text
      {...props}
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
      lh={1}
      fw={500}>
      {label}
    </Text>
  );
}
