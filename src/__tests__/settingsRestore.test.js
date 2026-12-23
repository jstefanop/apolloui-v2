import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { print } from 'graphql';
import { useLazyQuery, useQuery } from '@apollo/client';
import { TextDecoder, TextEncoder } from 'util';
import { renderWithProviders } from '../test-utils';
import SettingsTab from '../pages/settings/[tab]';

// A backup is taken before a reflash and restored after it, so the file is often
// from an older release than the page reading it.

const mockDispatch = jest.fn();
jest.mock('react-redux', () => ({
  ...jest.requireActual('react-redux'),
  useDispatch: () => mockDispatch,
  useSelector: () => ({ data: null, error: null, loading: false }),
}));
jest.mock('next/router', () => ({ useRouter: () => ({ query: { tab: 'extra' }, push: jest.fn() }) }));
jest.mock('../contexts/DeviceConfigContext', () => ({
  useDeviceType: () => 'miner',
  useDeviceConfig: () => ({ deviceType: 'miner', hasUsbMiners: false }),
}));
jest.mock('../hooks/useNodeStorage', () => ({
  __esModule: true,
  default: () => ({ storage: null, unavailable: false }),
}));
jest.mock('../hooks/usePoolProfiles', () => ({
  __esModule: true,
  default: () => ({ profiles: [], save: jest.fn() }),
}));
jest.mock('../components/settings/tabs/ExtraTab', () => {
  const { useSettings } = jest.requireActual('../components/settings/context/SettingsContext');
  return function ExtraTab() {
    const { setIsModalRestoreOpen } = useSettings();
    return <button onClick={() => setIsModalRestoreOpen(true)}>open restore</button>;
  };
});
jest.mock('@apollo/client', () => ({
  ...jest.requireActual('@apollo/client'),
  useQuery: jest.fn(),
  useLazyQuery: jest.fn(),
  useMutation: jest.fn(() => [jest.fn(), {}]),
}));

const current = { minerMode: 'eco', nodeSoftware: 'core_31_3', nodeEnableSoloMining: false };
const backedUpPool = { enabled: true, url: 'stratum+tcp://old:3333', username: 'w', password: 'x', index: 1 };

let saveSettings;
let savePools;

beforeEach(() => {
  Object.assign(global, { TextDecoder, TextEncoder });
  saveSettings = jest.fn(async () => ({ data: { Settings: { update: { error: null } } } }));
  savePools = jest.fn(async () => ({ data: { Pool: { updateAll: { error: null } } } }));

  const data = {
    Settings: { read: { result: { settings: current }, error: null } },
    Pool: { list: { result: { pools: [] }, error: null } },
  };
  const refetch = jest.fn(async () => ({ data }));
  useQuery.mockImplementation(() => ({ loading: false, data, refetch }));
  useLazyQuery.mockImplementation((document) => {
    const name = print(document);
    if (name.includes('SET_SETTINGS')) return [saveSettings, {}];
    if (name.includes('UPDATE_POOLS')) return [savePools, {}];
    return [jest.fn(), {}];
  });
});

const restore = async (backup) => {
  renderWithProviders(<SettingsTab />);
  fireEvent.click(screen.getByText('open restore'));
  const file = new File([JSON.stringify(backup)], 'apollo_backup.json', { type: 'application/json' });
  const input = await waitFor(() => {
    const el = document.querySelector('input[type="file"]');
    expect(el).toBeInTheDocument();
    return el;
  });
  await act(async () => {
    fireEvent.change(input, { target: { files: [file] } });
  });
  fireEvent.click(await screen.findByRole('button', { name: 'Restore' }));
  await waitFor(() => expect(mockDispatch).toHaveBeenCalled());
  expect(mockDispatch.mock.calls[0][0].payload.type).toBe('success');
  return saveSettings.mock.calls[0][0].variables.input;
};

const backupWith = (nodeSoftware) => ({
  settings: { __typename: 'Settings', minerMode: 'turbo', nodeSoftware },
  pools: [{ __typename: 'Pool', ...backedUpPool }],
});

describe('restoring a backup', () => {
  it.each(['core_25_1', 'core_28_1', 'core_29_2', 'core_31_0', 'knots_29_2', 'knots_29_3', null])(
    'keeps the installed node version when the backup names %s',
    async (nodeSoftware) => {
      expect(await restore(backupWith(nodeSoftware))).toEqual({ minerMode: 'turbo' });
      expect(savePools.mock.calls[0][0].variables.input).toEqual({ pools: [backedUpPool] });
    }
  );

  it('restores a node version that still ships', async () => {
    expect(await restore(backupWith('core_30_5'))).toEqual({
      minerMode: 'turbo',
      nodeSoftware: 'core_30_5',
    });
  });
});
