import { useTranslation } from "react-i18next";
import { Button, Container, Group, Stack, Text, Title } from "@mantine/core";
import { API_VERSION } from "#api/apiVersion.gen";
import { shortVersion, type IncompatibleApiError } from "#api/versions";

const LUTE_RELEASES = "https://github.com/LuteOrg/lute-v3/releases";
const APP_RELEASES = "https://github.com/oashrafov/lute-v3-frontend/releases";

export function IncompatibleApiPage({
  compatibility,
}: Pick<IncompatibleApiError, "compatibility">) {
  const { t } = useTranslation("page", { keyPrefix: "apiVersion" });
  const major = Number(API_VERSION.split(".")[0]);
  const needed = { needed: shortVersion(API_VERSION), major };

  let title: string;
  let description: string;
  let action: string;
  if (compatibility.status === "noApi") {
    title = t("noApiTitle");
    description = t("noApi", needed);
    action = "";
  } else {
    const { lute, apis } = compatibility.versions;
    const served = apis.map((api) => api.version).join(", ");
    title = t("incompatibleTitle");
    description = t("incompatible", { ...needed, lute, served });
    // Lute serves only newer majors: the app is too old, else Lute is.
    action = apis.every((api) => api.major > major)
      ? t("updateApp", { served })
      : t("updateLute", { major });
  }

  return (
    <Container size="sm" py={80}>
      <Stack gap="lg" align="center" ta="center">
        <Title order={1}>{title}</Title>
        <Text size="lg">{description}</Text>
        {action && <Text size="lg">{action}</Text>}
        <Group justify="center">
          <Button component="a" href={LUTE_RELEASES} target="_blank">
            {t("luteReleases")}
          </Button>
          <Button
            component="a"
            href={APP_RELEASES}
            target="_blank"
            variant="default">
            {t("appReleases")}
          </Button>
          <Button variant="subtle" onClick={() => window.location.reload()}>
            {t("retry")}
          </Button>
        </Group>
      </Stack>
    </Container>
  );
}
