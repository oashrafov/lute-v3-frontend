import { useState } from "react";
import { TextInput, type TextInputProps } from "@mantine/core";
import { useDebouncedCallback } from "@mantine/hooks";

interface DebouncedTextInput
  extends Omit<TextInputProps, "value" | "onChange"> {
  value: string;
  onChange: (value: string) => void;
  delay?: number;
}

/** A text input that reports its value once typing pauses. */
export function DebouncedTextInput({
  value,
  onChange,
  delay = 300,
  ...props
}: DebouncedTextInput) {
  const [text, setText] = useState(value);
  const [prevValue, setPrevValue] = useState(value);
  // Follows changes made from outside, e.g. a filter set from a cell.
  if (value !== prevValue) {
    setPrevValue(value);
    setText(value);
  }
  const report = useDebouncedCallback(onChange, delay);

  return (
    <TextInput
      {...props}
      value={text}
      onChange={(event) => {
        setText(event.currentTarget.value);
        report(event.currentTarget.value);
      }}
    />
  );
}
