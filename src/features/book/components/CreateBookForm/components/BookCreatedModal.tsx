import { Link } from "@tanstack/react-router";
import { Button, Group, Modal, Stack, type ModalProps } from "@mantine/core";
import { IconArrowRight } from "@tabler/icons-react";
import { HotkeyScope } from "#common/HotkeyScope/HotkeyScope";
import type { Book } from "#api/types";

interface BookCreatedModal extends ModalProps {
  book?: Book;
}

export function BookCreatedModal({ book, ...props }: BookCreatedModal) {
  return (
    <Modal title="Book created" {...props}>
      <HotkeyScope>
        <Stack>
          <Group justify="center">
            <Button variant="default" onClick={props.onClose}>
              Create another
            </Button>
            <Button
              color="green"
              rightSection={<IconArrowRight />}
              renderRoot={(props) => (
                <Link
                  to="/books/$bookId/pages/$pageNum"
                  params={{ bookId: book?.id, pageNum: 1 }}
                  {...props}
                />
              )}>
              Go to book
            </Button>
          </Group>
        </Stack>
      </HotkeyScope>
    </Modal>
  );
}
