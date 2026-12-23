import { fireEvent, screen } from '@testing-library/react';
import { useRouter } from 'next/router';
import { renderWithProviders } from '../../test-utils';
import moment, { setMomentLocale } from '../../lib/moment';
import LanguageSelector from './LanguageSelector';

jest.mock('next/router', () => ({ useRouter: jest.fn() }));

afterEach(() => setMomentLocale('en'));

it.each([
  ['fr', 'Français', 'janvier'],
  ['nl', 'Nederlands', 'januari'],
  ['ja', '日本語', '1月'],
])('selects %s on the current settings tab and localizes dates', async (locale, name, month) => {
  const router = {
    locale: 'en',
    pathname: '/settings/[tab]',
    query: { tab: 'node' },
    asPath: '/settings/node',
    push: jest.fn(),
  };
  useRouter.mockReturnValue(router);
  const { rerender } = renderWithProviders(<LanguageSelector />);
  fireEvent.click(screen.getByRole('button', { name: 'English' }));
  const option = await screen.findByRole('menuitem', { name });
  expect(option.querySelector('img')).toHaveAttribute('src', `/flags/${locale}.svg`);
  fireEvent.click(option);
  expect(router.push).toHaveBeenCalledWith(
    { pathname: router.pathname, query: router.query }, router.asPath, { locale }
  );

  useRouter.mockReturnValue({ ...router, locale });
  rerender(<LanguageSelector />);
  expect(screen.getByRole('button', { name })).toBeInTheDocument();
  setMomentLocale(locale);
  expect(moment([2026, 0, 1]).format('MMMM')).toBe(month);
});
