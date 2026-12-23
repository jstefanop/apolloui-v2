import React from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  useColorModeValue,
} from '@chakra-ui/react';
import { useIntl } from 'react-intl';
import LogsViewer from '../logs/LogsViewer';

const NavbarLogsModal = ({ isOpen, onClose }) => {
  const intl = useIntl();
  const modalBgColor = useColorModeValue('gray.300', 'gray.700');

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="6xl" scrollBehavior="inside">
      <ModalOverlay />
      <ModalContent maxH="80vh" bg={modalBgColor}>
        <ModalHeader>{intl.formatMessage({ id: 'settings.sections.system.logs.title' })}</ModalHeader>
        <ModalCloseButton />

        <ModalBody>
          <LogsViewer height="400px" />
        </ModalBody>

        <ModalFooter>
          <Button onClick={onClose}>{intl.formatMessage({ id: 'update.button.close' })}</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default NavbarLogsModal;
