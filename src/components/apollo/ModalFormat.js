import {
  Button,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  Flex,
  Progress,
  Text,
} from '@chakra-ui/react';
import { useIntl } from 'react-intl';
import { useFormatTask } from '../../contexts/FormatTaskContext';

// A view onto the format task owned by FormatTaskContext. Rendered once at layout
// level (not per-page), so it survives navigation; the outcome toast and progress
// tracking live in the context, this only renders the current state and forwards
// the two actions.
const ModalFormat = () => {
  const intl = useIntl();
  const { progress, isRunning, lastFailure, isModalOpen, closeModal, startFormat } =
    useFormatTask();

  return (
    <Modal
      closeOnOverlayClick={false}
      // Always dismissible. The format runs on the device, so this dialog is a
      // view of it, not the thing itself — and the navbar keeps a live indicator
      // while one is under way. A dialog that cannot be closed traps the whole UI
      // if the progress file is ever left behind.
      isOpen={isModalOpen}
      onClose={closeModal}
    >
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>{intl.formatMessage({ id: 'settings.sections.extra.format.title' })}</ModalHeader>
        <ModalBody>
          {isRunning ? (
            <Flex direction="column" gap={3}>
              <Text>{intl.formatMessage({ id: 'format.dialog.running' })}</Text>
              <Progress
                value={progress}
                size="md"
                borderRadius="md"
                colorScheme="purple"
                hasStripe
                isAnimated
              />
              <Text fontSize="sm" color="gray.500" alignSelf="flex-end">
                {progress}%
              </Text>
            </Flex>
          ) : (
            <Flex direction="column" gap={3}>
              <Text>{intl.formatMessage({ id: 'format.dialog.confirm' })}</Text>
              {/* Why the last attempt failed, kept here because the toast that
                  announced it is long gone by the time anyone reopens this. */}
              {lastFailure && (
                <Text color="red.400" fontSize="sm">
                  {lastFailure}
                </Text>
              )}
            </Flex>
          )}
        </ModalBody>

        <ModalFooter>
          {/* Never disabled: closing hides the dialog, it does not stop the
              format, and being unable to dismiss it traps the whole UI. */}
          <Button variant="ghost" mr={3} onClick={closeModal}>
            {intl.formatMessage({ id: isRunning ? 'update.button.hide' : 'update.button.close' })}
          </Button>
          <Button
            colorScheme="red"
            onClick={startFormat}
            isDisabled={isRunning}
            isLoading={isRunning}
            loadingText={intl.formatMessage({ id: 'format.dialog.loading' })}
          >
            {intl.formatMessage({ id: 'format.dialog.action' })}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default ModalFormat;
