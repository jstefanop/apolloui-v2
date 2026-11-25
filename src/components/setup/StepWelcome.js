// components/setup/StepWelcome.js
import { Box, Button, Flex, Text, useColorModeValue } from '@chakra-ui/react';
import { useIntl } from 'react-intl';

const StepWelcome = ({ setStep, isSoloNode, skipMiningType = false }) => {
  const intl = useIntl();
  const textColor = useColorModeValue('gray.300', 'white');
  
  const handleNext = () => {
    // For solo-node, skip mining type and go directly to wallet
    if (isSoloNode) {
      setStep('wallet');
    } else if (skipMiningType) {
      setStep(3); // No node to solo mine with: straight to the pool
    } else {
      setStep(2); // Go to mining type selection
    }
  };
  
  return (
    <Box mx="auto" py="150px">
      <Flex flexDir="column">
        <Text fontSize="4xl" fontWeight="700" lineHeight="8" color={textColor} mb="10">
          {intl.formatMessage({ id: 'setup.welcome.title' })}
          <br />
          {intl.formatMessage({ id: 'setup.welcome.subtitle' })}
        </Text>
        <Button
          fontSize="sm"
          bgColor="white"
          color="brand.800"
          fontWeight="500"
          w="300px"
          h="50"
          mb="24px"
          onClick={handleNext}
        >
          {intl.formatMessage({ id: 'setup.welcome.button' })}
        </Button>
      </Flex>
    </Box>
  );
};

export default StepWelcome;