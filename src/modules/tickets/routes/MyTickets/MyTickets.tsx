import { Alert, Button, Center, Loader, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { usePresenter } from './logic/usePresenter';
import { TicketCard } from './TicketCard/TicketCard';

/** /tickets — the upcoming shows the user has tickets for. */
export function MyTickets() {
  const { isGuest, isLoading, error, tickets, isEmpty, onLogIn, onFindShows } = usePresenter();

  if (isGuest) {
    return (
      <Stack align="center" gap="md" py="xl">
        <Title order={2}>My tickets</Title>
        <Text c="dimmed">Log in to see your tickets.</Text>
        <Button radius="xl" onClick={onLogIn}>
          Log in
        </Button>
      </Stack>
    );
  }

  return (
    <Stack gap="lg">
      <Title order={2}>My tickets</Title>
      {isLoading && (
        <Center py="xl">
          <Loader aria-label="Loading your tickets" />
        </Center>
      )}
      {error && (
        <Alert color="red" title="Could not load your tickets">
          {error}
        </Alert>
      )}
      {isEmpty && (
        <Stack align="center" gap="md" py="xl">
          <Text c="dimmed">No upcoming shows yet.</Text>
          <Button variant="light" radius="xl" onClick={onFindShows}>
            Find a show
          </Button>
        </Stack>
      )}
      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        {tickets.map((ticket) => (
          <TicketCard key={ticket.id} ticket={ticket} />
        ))}
      </SimpleGrid>
    </Stack>
  );
}
