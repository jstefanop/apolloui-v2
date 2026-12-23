import { renderWithProviders, fireEvent, waitFor } from '../../test-utils';
import LogsViewer from './LogsViewer';

// The device serves the UI over plain HTTP, where navigator.clipboard does not
// exist; the copy has to work without it.

const content = 'line one\nline two';

jest.mock('@apollo/client', () => ({
  ...jest.requireActual('@apollo/client'),
  useLazyQuery: () => [
    jest.fn(),
    { data: { Logs: { read: { result: { content, timestamp: null } } } } },
  ],
}));

jest.mock('react-redux', () => ({
  useDispatch: () => jest.fn(),
  useSelector: () => ({ data: null, loading: false, error: null }),
}));

jest.mock('../../contexts/DeviceConfigContext', () => ({
  useDeviceType: () => 'miner',
}));

describe('LogsViewer copy button', () => {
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

  it('copies the log text without navigator.clipboard', async () => {
    const view = renderWithProviders(<LogsViewer initialAutoRefresh={false} />);

    fireEvent.click(view.getByLabelText('Copy logs'));

    await waitFor(() => expect(copied).toBe(content));
  });
});
