import { Alert, Button, Center, Group, Loader, Stack, Stepper, Title } from '@mantine/core';
import { Navigate, Outlet } from 'react-router';
import { usePresenter } from './logic/usePresenter';

/** The frame of the booking flow: the show, the steps, and the current step's screen. */
export function BookingLayout() {
  const { redirect, status, error, title, active, onStepClick, onCancel } = usePresenter();

  if (redirect) return <Navigate to={redirect.to} state={redirect.state} replace />;

  return (
    <Stack gap="lg">
      <Group justify="space-between" wrap="nowrap">
        <Title order={2}>{title}</Title>
        <Button variant="subtle" color="gray" radius="xl" onClick={onCancel}>
          Cancel
        </Button>
      </Group>

      <Stepper active={active} onStepClick={onStepClick} allowNextStepsSelect={false} size="sm">
        <Stepper.Step label="Cinema" />
        <Stepper.Step label="Time" />
        <Stepper.Step label="Seat" />
        <Stepper.Step label="Summary" />
      </Stepper>

      {status === 'loading' && (
        <Center py="xl">
          <Loader aria-label="Loading the sessions" />
        </Center>
      )}
      {status === 'error' && (
        <Alert color="red" title="Could not load the sessions">
          {error}
        </Alert>
      )}
      {status === 'ready' && <Outlet />}
    </Stack>
  );
}
