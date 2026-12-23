import {
  Button,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Flex,
  Text,
  VStack,
  Code,
} from '@chakra-ui/react';
import { useIntl } from 'react-intl';

const ModalConnectNode = ({ isOpen, onClose, pass, address }) => {
  const intl = useIntl();
  return (
    <Modal size="3xl" isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>{intl.formatMessage({ id: 'node.panel.connect_tooltip' })}</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <Text mb={'5'}>
            {intl.formatMessage({ id: 'node.panel.credentials' })}
          </Text>
          <Flex>
            <VStack spacing={2} align="stretch">
              <Code>{intl.formatMessage({ id: 'node.panel.address' })}: {address}</Code>
              <Code>{intl.formatMessage({ id: 'setup.pool.username_label' })}: futurebit</Code>
              <Code>{intl.formatMessage({ id: 'signin.password_label' })}: {pass}</Code>
            </VStack>
          </Flex>
        </ModalBody>

        <ModalFooter>
          <Button colorScheme="blue" onClick={onClose}>
            {intl.formatMessage({ id: 'update.button.close' })}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default ModalConnectNode;
