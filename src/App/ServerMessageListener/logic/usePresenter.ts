import { useEffect } from 'react';
import { listenToServer } from './tasks/listenToServer';
import { sortServerMessages } from './tasks/sortServerMessages';

export function usePresenter() {
  // One connection while the app is mounted: each message goes to the task that sorts them.
  useEffect(() => {
    const listening = listenToServer({ onMessage: sortServerMessages });
    return listening.ok ? listening.data.stop : undefined;
  }, []);
}
