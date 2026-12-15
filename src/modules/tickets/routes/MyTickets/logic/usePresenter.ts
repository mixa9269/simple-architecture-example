import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { selectUserEmail } from '~/entities/session/sessionSlice';
import type { TaskResult } from '~/lib/taskResult';
import type { Ticket } from '~types/tickets';
import { loadMyTickets } from './tasks/loadMyTickets';

const NO_TICKETS: Ticket[] = [];

/** The user's upcoming shows; a guest is asked to log in (and comes back here). */
export function usePresenter() {
  const user = useSelector(selectUserEmail);
  const navigate = useNavigate();
  // The answer is kept with its user: the tickets are personal, another user waits for their own.
  const [loaded, setLoaded] = useState<{ user: string; result: TaskResult<Ticket[]> } | null>(null);

  useEffect(() => {
    if (!user) return undefined;
    const controller = new AbortController();
    void loadMyTickets(controller.signal).then((result) => {
      if (!controller.signal.aborted) setLoaded({ user, result });
    });
    return () => controller.abort();
  }, [user]);

  const result = loaded?.user === user ? loaded.result : null;
  const tickets = result?.ok ? result.data : NO_TICKETS;

  return {
    isGuest: user === null,
    isLoading: result === null,
    error: result && !result.ok ? result.error : null,
    tickets,
    isEmpty: result?.ok === true && tickets.length === 0,
    onLogIn: () => navigate('/login', { state: { from: '/tickets' } }),
    onFindShows: () => navigate('/'),
  };
}
