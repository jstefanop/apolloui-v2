import { renderHook } from '@testing-library/react';
import { useQuery } from '@apollo/client';
import { useDeviceConfig } from '../contexts/DeviceConfigContext';
import useNodeStorage from './useNodeStorage';

jest.mock('@apollo/client', () => ({
  ...jest.requireActual('@apollo/client'),
  useQuery: jest.fn(),
}));
jest.mock('../contexts/DeviceConfigContext', () => ({ useDeviceConfig: jest.fn() }));

const given = ({ state, noNodeDriveSlot }) => {
  useDeviceConfig.mockReturnValue({ noNodeDriveSlot });
  useQuery.mockReturnValue({
    data: { Node: { storage: { result: { state, low: false, free: null } } } },
    loading: false,
  });
  return renderHook(() => useNodeStorage()).result.current;
};

// The device reports `no-drive` whether a drive is missing from its slot or the
// chassis has no slot; only the second is told "not installed".
describe('useNodeStorage', () => {
  it('keeps `no-drive` on a chassis with a drive slot', () => {
    const result = given({ state: 'no-drive', noNodeDriveSlot: false });
    expect(result.state).toBe('no-drive');
    expect(result.unavailable).toBe(true);
  });

  it('reports `not-installed` on a chassis without one, everywhere it is read', () => {
    const result = given({ state: 'no-drive', noNodeDriveSlot: true });
    expect(result.state).toBe('not-installed');
    expect(result.storage.state).toBe('not-installed');
    expect(result.unavailable).toBe(true);
  });

  it('leaves every other state alone', () => {
    expect(given({ state: 'ready', noNodeDriveSlot: true }).state).toBe('ready');
    expect(given({ state: 'unformatted', noNodeDriveSlot: true }).state).toBe('unformatted');
  });
});
