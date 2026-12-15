import { useSuspenseQuery } from "@tanstack/react-query";
import { Box, Text } from "@mantine/core";
import { BooksTable } from "#book/components/BooksTable/BooksTable";
import { BooksGrid } from "#book/components/BooksGrid/BooksGrid";
import { PageTitle } from "#common/PageTitle/PageTitle";
import { PageContainer } from "#common/PageContainer/PageContainer";
import { DemoNotice } from "#components/DemoNotice/DemoNotice";
import { WelcomeAlert } from "#components/WelcomeAlert/WelcomeAlert";
import { useMediaQuery } from "#hooks/useMediaQuery";
import { query } from "#settings/api/queries";

export function HomePage() {
  const media = useMediaQuery();
  const { data } = useSuspenseQuery(query.appState());
  const { data: settings } = useSuspenseQuery(query.settings());
  const streak = data.readingStreak;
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
          {!media || media === "desktop" ? <BooksTable /> : <BooksGrid />}
        </PageContainer>
      )}

      {settings.showStreakOnHome && streak > 0 && (
        <Text ta="center" size="lg" fw={700} mt={20}>
          Reading streak: {streak} {streak === 1 ? "day" : "days"}
        </Text>
      )}
    </>
  );
}
