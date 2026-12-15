import type { ComponentPropsWithRef } from "react";
import { IconBookmarksFilled } from "@tabler/icons-react";
import { PageActionButton } from "./PageActionButton";

export function BookmarksButton(props: ComponentPropsWithRef<"button">) {
  return <PageActionButton icon={IconBookmarksFilled} {...props} />;
}
