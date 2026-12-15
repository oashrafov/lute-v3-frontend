import {
  Popover,
  UnstyledButton,
  Image,
  type PopoverProps,
} from "@mantine/core";

interface TermImagePopover extends PopoverProps {
  /** The term's imageUrl. */
  src: string;
}

export function TermImagePopover({ src, ...props }: TermImagePopover) {
  return (
    <Popover position="left" {...props}>
      <Popover.Target>
        <UnstyledButton display="block">
          <Image radius={5} w={50} h={50} src={src} />
        </UnstyledButton>
      </Popover.Target>
      <Popover.Dropdown p={0}>
        <Image radius={5} mah="200px" src={src} />
      </Popover.Dropdown>
    </Popover>
  );
}
