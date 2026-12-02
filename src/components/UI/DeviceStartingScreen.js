import { Flex, Heading, Spinner, Text, useColorModeValue } from '@chakra-ui/react';
import { useIntl } from 'react-intl';
import AuthLayout from '../layouts/Auth';
import illustration from '../../assets/img/networking_banner.png';

export default function DeviceStartingScreen() {
  const intl = useIntl();
  const t = (id) => intl.formatMessage({ id: `device_starting.${id}` });
  const textColor = useColorModeValue('brand.800', 'white');
  const textColorSecondary = useColorModeValue('gray.600', 'gray.500');

  return (
    <AuthLayout image={illustration.src} card>
      <Flex
        direction="column"
        align="center"
        textAlign="center"
        w={{ base: '100%', md: '420px' }}
        maxW="100%"
        px={{ base: '20px', md: '0px' }}
        pb="30px"
      >
        <Spinner
          size="xl"
          thickness="4px"
          color="blue.500"
          speed="0.9s"
          label={t('title')}
          mb="24px"
        />
        <Heading color={textColor} fontSize="36px" mb="10px">
          {t('title')}
        </Heading>
        <Text color={textColorSecondary} fontWeight="400" fontSize="md">
          {t('description')}
        </Text>
      </Flex>
    </AuthLayout>
  );
}
