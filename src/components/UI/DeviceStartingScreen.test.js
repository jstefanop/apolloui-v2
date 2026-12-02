import { render, screen } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import { IntlProvider } from 'react-intl';
import itMessages from '../../locales/it.json';
import { flattenMessages } from '../../lib/utils';
import DeviceStartingScreen from './DeviceStartingScreen';

it('speaks the chosen language, not English', () => {
  render(
    <ChakraProvider>
      <IntlProvider locale="it" messages={flattenMessages(itMessages)}>
        <DeviceStartingScreen />
      </IntlProvider>
    </ChakraProvider>
  );
  // Shown once, and once more as the spinner's accessible label.
  expect(screen.getAllByText('Avvio in corso')).toHaveLength(2);
  expect(screen.getByText(/Il tuo Apollo si sta avviando/)).toBeInTheDocument();
  // The spinner's own accessible label, which Chakra defaults to English.
  expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
});
