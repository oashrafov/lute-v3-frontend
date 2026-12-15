import { useSuspenseQuery } from "@tanstack/react-query";
import { Box } from "@mantine/core";
import { BooksTable } from "#book/components/BooksTable/BooksTable";
import { BooksGrid } from "#book/components/BooksGrid/BooksGrid";
import { PageTitle } from "#common/PageTitle/PageTitle";
import { PageContainer } from "#common/PageContainer/PageContainer";
import { DemoNotice } from "#components/DemoNotice/DemoNotice";
import { WelcomeAlert } from "#components/WelcomeAlert/WelcomeAlert";
import { ReadingStreak } from "#components/ReadingStreak/ReadingStreak";
import { useMediaQuery } from "#hooks/useMediaQuery";
import { query } from "#settings/api/queries";

export function HomePage() {
  const media = useMediaQuery();
  const { data } = useSuspenseQuery(query.appState());
  const { data: settings } = useSuspenseQuery(query.settings());
  return (
    <>
      {data.isDemoData && data.tutorialBookId !== null && (
        <Box px={20} pb={10}>
          <DemoNotice tutorialBookId={data.tutorialBookId} />
        </Box>
      )}

      {!data.hasLanguages && <WelcomeAlert />}

      {data.hasBooks && (
        <PageContainer>
          <PageTitle>Books</PageTitle>
          {settings.showStreakOnHome && (
            <ReadingStreak days={data.readingStreak} />
          )}
          {!media || media === "desktop" ? <BooksTable /> : <BooksGrid />}
        </PageContainer>
      )}
    </>
  );
}
