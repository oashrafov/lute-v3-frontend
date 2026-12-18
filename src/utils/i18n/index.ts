import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import enPage from "../../locales/en/page.json";
import enForm from "../../locales/en/form.json";

export const resources = {
  en: {
    page: enPage,
    form: enForm,
  },
};

i18next.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  // React escapes text it renders; escaping here too would show "/" in a
  // value as "&#x2F;".
  interpolation: { escapeValue: false },
});

export default i18next;
