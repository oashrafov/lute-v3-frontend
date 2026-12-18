import { useState } from "react";
import { Tabs } from "@mantine/core";
import { IconPhoto } from "@tabler/icons-react";
import { MAX_VISIBLE_DICT_TABS } from "#resources/constants";
import { getLookupURL } from "#helpers/language";
import { DictsMenu } from "./components/DictsMenu";
import { VisibleDictsContainer } from "./components/VisibleDictsContainer";
import { DictsTabs } from "./components/DictsTabs";
import { IFramePanel } from "./components/IFramePanel";
import { ImagesPanel } from "./components/ImagesPanel";
import { DictTab } from "./components/DictTab";
import { Tab } from "./components/Tab";
import type { Dictionary } from "#api/types";
import classes from "./DictsPane.module.css";

interface DictsPane {
  termText: string;
  languageId: number;
  dictionaries: Dictionary[];
  onReturnFocusToForm?: () => void;
}

const tabValues = {
  dropdown: "dropdownTab",
  images: "imagesTab",
};

export function DictsPane({
  termText,
  languageId,
  dictionaries,
  onReturnFocusToForm,
}: DictsPane) {
  const [activeDropdownUrl, setActiveDropdownUrl] = useState("");
  const [isImagesTabActive, setIsImagesTabActive] = useState(false);
  const visibleDicts = dictionaries.slice(0, MAX_VISIBLE_DICT_TABS);
  const dropdownDicts = dictionaries.slice(MAX_VISIBLE_DICT_TABS);
  const embeddedVisibleDicts = visibleDicts.filter(
    (dict) => dict.type === "embedded"
  );

  return (
    <DictsTabs
      defaultValue={String(visibleDicts[0].id)}
      onChange={(tab) => setIsImagesTabActive(tab === tabValues.images)}>
      <Tabs.List className={`${classes.flex} ${classes.tabList}`}>
        <VisibleDictsContainer>
          {visibleDicts.map((dict) => (
            <DictTab
              key={dict.id ?? dict.url}
              dict={dict}
              value={String(dict.id)}
              termText={termText}
            />
          ))}
        </VisibleDictsContainer>

        {dropdownDicts.length > 0 && (
          <DictsMenu
            termText={termText}
            dicts={dropdownDicts}
            onClick={setActiveDropdownUrl}
            tabValue={tabValues.dropdown}
          />
        )}

        <Tab
          value={tabValues.images}
          leftSection={<IconPhoto />}
          aria-label="Images"
        />
      </Tabs.List>

      {embeddedVisibleDicts.map((dict) => (
        <IFramePanel
          key={dict.id ?? dict.url}
          frameSrc={getLookupURL(dict.url, termText)}
          value={String(dict.id)}
          onFrameLoad={onReturnFocusToForm} // !fix: calling this causes loss of dict scroll position
        />
      ))}

      <IFramePanel
        frameSrc={getLookupURL(activeDropdownUrl, termText)}
        onFrameLoad={onReturnFocusToForm}
        value={tabValues.dropdown}
      />

      <ImagesPanel
        value={tabValues.images}
        termText={termText}
        languageId={languageId}
        isActive={isImagesTabActive}
      />
    </DictsTabs>
  );
}
