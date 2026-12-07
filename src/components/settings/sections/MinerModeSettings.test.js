import { renderWithProviders } from '../../../test-utils';
import MinerModeSettings from './MinerModeSettings';

// Custom mode shows the controls of every kind of board that is mining: on an
// Apollo III with USB boards attached, the USB boards take voltage and frequency
// from the same settings, so they need their own sliders next to the hashrate.

// jsdom has no ResizeObserver, which the Chakra slider needs to mount.
window.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

let ctx;
let device;

jest.mock('../context/SettingsContext', () => ({
  useSettings: () => ctx,
}));

jest.mock('../../../contexts/DeviceConfigContext', () => ({
  useDeviceConfig: () => device,
}));

const settings = {
  minerMode: 'custom',
  minerHashrate: 15,
  voltage: 45,
  frequency: 32,
  fan_low: 40,
  fan_high: 60,
};

const setup = (minerFamily, isHybrid) => {
  device = { minerFamily, isHybrid };
  ctx = { settings, setSettings: () => {}, setErrorForm: () => {} };
  return renderWithProviders(<MinerModeSettings />);
};

// The title, value and badge of a slider share one header row.
const sliderHeader = (view, title) => view.getByText(title).parentElement.textContent;

describe('MinerModeSettings custom sliders', () => {
  it('Apollo III with USB boards: hashrate for the III, power and frequency for the USB boards', () => {
    const view = setup('apollo-iii', true);

    expect(sliderHeader(view, 'Target hashrate')).toBe('Target hashrate15 TH/sApollo III only');
    expect(sliderHeader(view, 'Power')).toBe('Power45%USB miners only');
    expect(sliderHeader(view, 'Frequency')).toBe('Frequency32USB miners only');
  });

  it('Apollo III alone: only the hashrate, with no badge', () => {
    const view = setup('apollo-iii', false);

    expect(sliderHeader(view, 'Target hashrate')).toBe('Target hashrate15 TH/s');
    expect(view.queryByText('Power')).toBeNull();
    expect(view.queryByText('Frequency')).toBeNull();
  });

  it('Apollo I/II: power and frequency, with no badge', () => {
    const view = setup('legacy', false);

    expect(view.queryByText('Target hashrate')).toBeNull();
    expect(sliderHeader(view, 'Power')).toBe('Power45%');
    expect(sliderHeader(view, 'Frequency')).toBe('Frequency32');
  });
});
