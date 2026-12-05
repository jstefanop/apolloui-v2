import { renderWithProviders, screen, fireEvent } from '../../../test-utils';
import NodeSettings from './NodeSettings';
import en from '../../../locales/en.json';

let ctx;

jest.mock('../context/SettingsContext', () => ({ useSettings: () => ctx }));
jest.mock('../../../hooks/useNodeStorage', () => () => ({ state: 'ready' }));
jest.mock('react-redux', () => ({
  ...jest.requireActual('react-redux'),
  useSelector: () => ({ data: {} }),
}));

const node = en.settings.sections.node;

const mount = (saved, working = saved) => {
  ctx = {
    settings: working,
    currentSettings: saved,
    setSettings: () => {},
    setErrorForm: () => {},
    setIsModalConnectOpen: () => {},
  };
  renderWithProviders(<NodeSettings />);
};

const advancedShown = () => !!screen.queryByText(node.mempool_policy.title);
const clickAdvanced = () => fireEvent.click(screen.getByLabelText(node.advanced.title));

describe('NodeSettings Advanced', () => {
  it('is closed when nothing advanced is saved, and opens both cards on click', () => {
    mount({ nodeUserConf: '' });
    expect(advancedShown()).toBe(false);
    expect(screen.queryByText(node.node_config.title)).not.toBeInTheDocument();

    clickAdvanced();

    expect(advancedShown()).toBe(true);
    expect(screen.getByText(node.node_config.title)).toBeInTheDocument();
    expect(screen.getByLabelText(node.mempool_policy.reject_bare_multisig.title)).not.toBeChecked();
  });

  it.each([
    ['a custom config', { nodeUserConf: 'dbcache=1000' }],
    ['a policy switch', { nodeUserConf: '', nodeRejectBareMultisig: true }],
  ])('opens by itself with %s saved, and closes on click', (_, saved) => {
    mount(saved);
    expect(advancedShown()).toBe(true);

    clickAdvanced();

    expect(advancedShown()).toBe(false);
  });

  it('stays open while the working copy turns the last option off', () => {
    mount({ nodeRejectBareMultisig: true }, { nodeRejectBareMultisig: false });
    expect(advancedShown()).toBe(true);
    expect(screen.getByLabelText(node.mempool_policy.reject_bare_multisig.title)).not.toBeChecked();
  });
});
