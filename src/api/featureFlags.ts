import { apiUrl } from './callApi';

/** /api/feature-flags — flags that switch parts of the app for everybody. */
export const featureFlags = {
  /** The live stream (Server-Sent Events): `event: flags` now and after every change. */
  streamUrl: apiUrl('/api/feature-flags/stream'),
};
