import { useMemo } from 'react';
import { useQuery } from '@apollo/client';
import { NODE_STORAGE_QUERY } from '../graphql/nodeStorage';
import { useDeviceConfig } from '../contexts/DeviceConfigContext';

// Whether this device has anywhere to put a blockchain.
//
// It answers a question the UI used to guess at: with no SSD the node cannot
// start, the RPC refuses the connection, and the panel said "your node is not
// running" — true, and useless to someone whose device shipped without a drive.
//
// Hardware does not change while a page is open, so this is asked for once and
// polled slowly; the pages that need it read the same answer.
export const useNodeStorage = () => {
  const { noNodeDriveSlot } = useDeviceConfig();
  const { data, loading } = useQuery(NODE_STORAGE_QUERY, {
    fetchPolicy: 'cache-first',
    pollInterval: 60000,
  });

  const reported = data?.Node?.storage?.result || null;
  // The device reports `no-drive` either way, but on a chassis without a drive
  // slot "fit a drive" is advice its owner cannot follow.
  const storage = useMemo(
    () =>
      noNodeDriveSlot && reported?.state === 'no-drive'
        ? { ...reported, state: 'not-installed' }
        : reported,
    [noNodeDriveSlot, reported]
  );

  return {
    storage,
    loading,
    // Nothing is claimed until the device has answered: treating "not asked yet"
    // as "no drive" would flash the wrong panel on every load, and treating a
    // failed check as "no drive" would tell a working node to buy hardware.
    unavailable: !!storage && storage.state !== 'ready' && storage.state !== 'unknown',
    state: storage?.state ?? null,
    // The drive is filling up. Distinct from `unavailable` on purpose: a low
    // drive still runs the node, and the pages that gate on availability must
    // not start treating it as missing.
    low: storage?.low === true,
    // Bytes, as a number; null when the device could not measure.
    free: storage?.free != null ? Number(storage.free) : null,
  };
};

export default useNodeStorage;
