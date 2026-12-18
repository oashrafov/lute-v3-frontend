import type { ClipboardEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Alert,
  Box,
  Button,
  FileButton,
  Group,
  Image,
  Loader,
  ScrollArea,
  SimpleGrid,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { IconUpload } from "@tabler/icons-react";
import { getErrorMessage } from "#api/errors";
import type { UserImage } from "#api/types";
import { mutation } from "#term/api/mutations";
import { query } from "#term/api/queries";
import { useTermImageContext } from "#term/hooks/useTermImageContext";
import { TabPanel } from "./common/TabPanel";

const IMAGE_TYPES = "image/jpeg,image/png,image/gif,image/webp";

interface ImagesPanelProps {
  value: string;
  termText: string;
  languageId: number;
  isActive: boolean;
}

export function ImagesPanel({
  value,
  termText,
  languageId,
  isActive,
}: ImagesPanelProps) {
  const termImage = useTermImageContext();
  const search = useQuery({
    ...query.imageSearch(termText),
    enabled: isActive && termText.trim() !== "",
  });
  const importImage = mutation.useImportImage();
  const uploadImage = mutation.useUploadImage();
  const isSaving = importImage.isPending || uploadImage.isPending;

  function applyImage(image: UserImage) {
    termImage?.setImage(image.filename);
  }

  function handlePick(url: string) {
    importImage.mutate(
      { params: { path: { languageId } }, body: { url, text: termText } },
      { onSuccess: applyImage }
    );
  }

  function handleUpload(file: File | null) {
    if (!file) return;
    uploadImage.mutate(
      { languageId, file, text: termText },
      { onSuccess: applyImage }
    );
  }

  function handlePaste(e: ClipboardEvent) {
    const image = [...e.clipboardData.files].find((f) =>
      f.type.startsWith("image/")
    );
    if (image) {
      e.preventDefault();
      handleUpload(image);
    }
  }

  return (
    <TabPanel value={value}>
      <Box
        h="100%"
        p="xs"
        tabIndex={0}
        onPaste={handlePaste}
        aria-label="Images: pick one, upload one, or paste one here">
        <Group justify="space-between" mb="xs" wrap="nowrap">
          <Text size="sm" c="dimmed">
            Pick an image, upload one, or paste one here.
          </Text>
          <Group gap="xs" wrap="nowrap">
            {isSaving && <Loader size="xs" aria-label="Saving the image" />}
            <FileButton onChange={handleUpload} accept={IMAGE_TYPES}>
              {(props) => (
                <Button
                  {...props}
                  size="xs"
                  variant="light"
                  leftSection={<IconUpload size={16} />}>
                  Upload an image
                </Button>
              )}
            </FileButton>
          </Group>
        </Group>
        <ScrollArea h="calc(100% - 40px)">
          {search.isPending && search.fetchStatus === "fetching" && (
            <Loader size="sm" m="md" aria-label="Searching for images" />
          )}
          {search.isError && (
            <Alert color="red" title="The image search failed">
              {getErrorMessage(search.error)}
            </Alert>
          )}
          {search.data?.length === 0 && (
            <Text size="sm" c="dimmed">
              No images found for “{termText}”.
            </Text>
          )}
          {search.data && search.data.length > 0 && (
            <SimpleGrid cols={{ base: 3, sm: 5 }} spacing="xs">
              {search.data.map(({ url }, i) => (
                <UnstyledButton
                  key={url}
                  disabled={isSaving}
                  onClick={() => handlePick(url)}
                  aria-label={`Use image ${i + 1}`}>
                  <Image
                    src={url}
                    h={100}
                    fit="cover"
                    radius="sm"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    alt=""
                  />
                </UnstyledButton>
              ))}
            </SimpleGrid>
          )}
        </ScrollArea>
      </Box>
    </TabPanel>
  );
}
