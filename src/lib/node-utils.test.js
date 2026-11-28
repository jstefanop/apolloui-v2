import { screen } from '@testing-library/react';
import { renderWithProviders } from '../test-utils';
import { getMinerHashboardType, getNodeErrorMessage } from './utils';

describe('getMinerHashboardType (internal vs USB hashboard)', () => {
  it('serial ttyS1 → Internal', () => {
    renderWithProviders(<div>{getMinerHashboardType('/dev/ttyS1')}</div>);
    expect(screen.getByText(/Internal/)).toBeInTheDocument();
  });
  it('USB (ttyACM) → External', () => {
    renderWithProviders(<div>{getMinerHashboardType('/dev/ttyACM0')}</div>);
    expect(screen.getByText(/External/)).toBeInTheDocument();
  });
});

describe('getNodeErrorMessage (error → message/type)', () => {
  // intl omitted → getMessage returns the message id, easy to assert.
  it('no error → null sentence, warning', () => {
    expect(getNodeErrorMessage([], null)).toEqual({ sentence: null, type: 'warning' });
  });
  it('ECONNREFUSED → connection_refused', () => {
    expect(getNodeErrorMessage([{ code: 'ECONNREFUSED' }], null).sentence).toBe('node.error.connection_refused');
  });
  it('code -28 (warmup) → starting_up, info', () => {
    const r = getNodeErrorMessage([{ code: -28 }], null);
    expect(r.sentence).toBe('node.error.starting_up');
    expect(r.type).toBe('info');
  });
  it('authentication type → waiting_response, info', () => {
    const r = getNodeErrorMessage([{ type: 'authentication' }], null);
    expect(r.sentence).toBe('node.error.waiting_response');
    expect(r.type).toBe('info');
  });

  // The refused connection is the CONSEQUENCE of having nowhere to run, so the
  // drive is what the user is told about — but only when the node is actually
  // failing. The probe can misread a working setup, and an alert over a node
  // that is answering is a bug report waiting to happen.
  it('explains the drive instead of the RPC error it caused', () => {
    const r = getNodeErrorMessage([{ code: 'ECONNREFUSED' }], null, { state: 'no-drive' });
    expect(r.sentence).toBe('node.storage.no-drive');
    expect(r.type).toBe('info');
  });
  it('says no drive is installed, as info, on a chassis without a drive slot', () => {
    const r = getNodeErrorMessage([{ code: 'ECONNREFUSED' }], null, { state: 'not-installed' });
    expect(r.sentence).toBe('node.storage.not-installed');
    expect(r.type).toBe('info');
  });
  it('stays quiet about the drive while the node is answering', () => {
    expect(getNodeErrorMessage([], null, { state: 'foreign' })).toEqual({
      sentence: null,
      type: 'warning',
    });
  });
});
