import { Box, VStack, Text, Heading, Spinner } from '@chakra-ui/react';
import { useIntl } from 'react-intl';

export default function DeviceStartingScreen() {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id: `device_starting.${id}` });

  return (
    <Box
      position="fixed"
      inset={0}
      zIndex={9999}
      bg="linear-gradient(135deg, #0b1437 0%, #111c44 60%, #0b1437 100%)"
      display="flex"
      alignItems="center"
      justifyContent="center"
    >
      <VStack spacing={6} maxW="460px" w="full" px={6} textAlign="center">
        <Spinner size="xl" thickness="4px" color="blue.400" speed="0.9s" label={t('title')} />
        <VStack spacing={2}>
          <Heading size="lg" color="white" fontWeight="700" letterSpacing="-0.02em">
            {t('title')}
          </Heading>
          <Text color="whiteAlpha.600" fontSize="sm" lineHeight="1.6">
            {t('description')}
          </Text>
        </VStack>
        <Text color="whiteAlpha.200" fontSize="xs">
          FutureBit Apollo
        </Text>
      </VStack>
    </Box>
  );
}
