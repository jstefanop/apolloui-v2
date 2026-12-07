import { renderWithProviders, fireEvent, waitFor } from '../test-utils';
import System from '../pages/system';

// The device serves the UI over plain HTTP, where navigator.clipboard does not
// exist; the copy has to work without it.

jest.mock('react-redux', () => ({
  ...jest.requireActual('react-redux'),
  useSelector: (selector) => selector(),
}));

jest.mock('../redux/reselect/mcu', () => ({
  mcuSelector: () => ({
    loading: false,
    error: null,
    data: {
      network: [
        { name: 'wlan0', address: '192.168.1.20', mac: 'aa:aa' },
        { name: 'eth0', address: '192.168.1.10', mac: 'bb:bb' },
      ],
    },
  }),
}));

jest.mock('../redux/reselect/settings', () => ({
  settingsSelector: () => ({ data: { temperatureUnit: 'c' } }),
}));

jest.mock('../hooks/useWifiStatus', () => ({
  useWifiStatus: () => ({ status: { ssid: 'home' } }),
}));

describe('System page copy IP buttons', () => {
  let copied;

  beforeEach(() => {
    copied = null;
    expect(navigator.clipboard).toBeUndefined();
    // jsdom has no execCommand; capture what the copy selected.
    document.execCommand = jest.fn((command) => {
      if (command === 'copy') copied = document.getSelection().toString();
      return true;
    });
  });

  it.each([
    ['Wi-Fi', 0, '192.168.1.20'],
    ['ethernet', 1, '192.168.1.10'],
  ])('copies the %s address without navigator.clipboard', async (_name, index, address) => {
    const view = renderWithProviders(<System />);

    fireEvent.click(view.getAllByLabelText('Copy IP')[index]);

    expect(copied).toBe(address);
    await waitFor(() => expect(view.getByText('IP address copied to clipboard')).toBeTruthy());
  });
});
