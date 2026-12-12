import type { AppSliceCreator, ConnectivitySlice } from '../types';

export const createConnectivitySlice: AppSliceCreator<ConnectivitySlice> = (
  set
) => ({
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,

  setOnline: (isOnline) =>
    set({ isOnline }, false, 'connectivity/setOnline'),
});
