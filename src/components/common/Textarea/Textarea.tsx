import type { RefObject } from "react";
import { Textarea as MantineTextarea, type TextareaProps } from "@mantine/core";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";

interface Textarea<T extends FieldValues> extends TextareaProps {
  name: Path<T>;
  control: Control<T>;
  inputRef?: RefObject<HTMLTextAreaElement | null>;
}

export function Textarea<T extends FieldValues>({
  name,
  control,
  inputRef,
  ...props
}: Textarea<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <MantineTextarea
          {...props}
          {...field}
          error={props.error ?? fieldState.error?.message}
          ref={inputRef}
        />
      )}
    />
  );
}
