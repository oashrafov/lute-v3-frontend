import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { UnstyledButton } from "@mantine/core";
import { modals } from "@mantine/modals";
import { MenuLink } from "./MenuLink";
import { appInfo } from "#resources/modals";
import { menu } from "#resources/menus";
import { mutation } from "#settings/api/mutations";
import { query as settingsQuery } from "#settings/api/queries";
import { CollapsingMenu } from "./CollapsingMenu";
import { MenuSection } from "./MenuSection";
import classes from "../DrawerMenu.module.css";

export function DrawerLinks() {
  const { mutate: createBackup } = mutation.useCreateBackup();
  const { data: settings } = useQuery(settingsQuery.settings());
  return (
    <nav className={classes.nav}>
      <ul>
        {[menu.home, menu.book, menu.languages].map((menu) => (
          <UnstyledButton
            key={menu.label}
            className={classes.control}
            renderRoot={(props) => <Link to={menu.action} {...props} />}>
            <MenuSection label={menu.label} icon={menu.icon} />
          </UnstyledButton>
        ))}

        {[menu.terms, menu.backup, menu.settings].map((section) => (
          <CollapsingMenu key={section.label} section={section}>
            {section.children.map((link) => (
              <MenuLink key={link.action} item={link} />
            ))}
            {section === menu.settings && settings?.useAnkiconnect && (
              <MenuLink item={menu.anki} />
            )}
            {section === menu.backup && (
              <UnstyledButton
                className={classes.link}
                onClick={() => createBackup({})}>
                {menu.createBackup.label}
              </UnstyledButton>
            )}
          </CollapsingMenu>
        ))}

        <CollapsingMenu section={menu.about}>
          <UnstyledButton
            className={classes.link}
            onClick={() => modals.openContextModal(appInfo)}>
            {menu.info.label}
          </UnstyledButton>
          <MenuLink item={menu.stats} />
          <a className={classes.link} href={menu.docs.action} target="_blank">
            {menu.docs.label}
          </a>
          <a
            className={classes.link}
            href={menu.discord.action}
            target="_blank">
            {menu.discord.label}
          </a>
        </CollapsingMenu>
      </ul>
    </nav>
  );
}
