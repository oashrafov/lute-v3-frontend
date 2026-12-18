import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useSuspenseQuery } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { API_VERSION } from "#api/apiVersion.gen";
import { checkCompatibility, shortVersion } from "#api/versions";
import { query } from "#settings/api/queries";

/**
 * Tells the user, once, when Lute serves an older minor than the app's api
 * version, or will stop serving it.
 */
export function ApiVersionNotice() {
  const { t } = useTranslation("page", { keyPrefix: "apiVersion" });
  // Cached for the session, so the notice isn't shown again on navigation.
  const { data: versions } = useSuspenseQuery(query.versions());

  useEffect(() => {
    const compatibility = checkCompatibility(versions);
    if (compatibility.status !== "older" && compatibility.status !== "ok") {
      return;
    }
    const { served } = compatibility;
    const values = {
      lute: compatibility.versions.lute,
      served: served.version,
      needed: shortVersion(API_VERSION),
    };
    if (compatibility.status === "older") {
      notifications.show({
        id: "api-version-older",
        color: "yellow",
        title: t("olderTitle"),
        message: t("older", values),
        autoClose: false,
      });
    }
    if (served.deprecated) {
      const sunset = served.sunset
        ? t("sunset", { date: new Date(served.sunset).toLocaleDateString() })
        : "";
      notifications.show({
        id: "api-version-deprecated",
        color: "yellow",
        title: t("deprecatedTitle"),
        message: t("deprecated", { ...values, sunset }),
        autoClose: false,
      });
    }
  }, [versions, t]);

  return null;
}
