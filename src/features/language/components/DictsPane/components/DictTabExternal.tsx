import type { ElementType } from "react";
import { useQuery } from "@tanstack/react-query";
import { IconExternalLink } from "@tabler/icons-react";
import { DictFavicon } from "./common/DictFavicon";
import type { Dictionary } from "#api/types";
import { getLookupURL, openDictPopup } from "#helpers/language";
import { query as settingsQuery } from "#settings/api/queries";

interface DictTabExternal {
  termText: string;
  dict: Dictionary;
  innerRef?: React.ForwardedRef<HTMLElement>;
  component: ElementType;
}

export function DictTabExternal({
  dict,
  termText,
  innerRef,
  component: Component,
}: DictTabExternal) {
  const { data: settings } = useQuery(settingsQuery.settings());
  const inNewTab = settings?.openDictionaryPopupInNewTab ?? false;
  return (
    <Component
      ref={innerRef}
      component="a"
      variant="default"
      fw="normal"
      ml={2}
      leftSection={<DictFavicon hostname={dict.hostname} />}
      rightSection={<IconExternalLink size={16} stroke={1.6} />}
      onClick={() => openDictPopup(getLookupURL(dict.url, termText), inNewTab)}>
      {dict.label}
    </Component>
  );
}
