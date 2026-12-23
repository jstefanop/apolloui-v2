import {
  Flex,
  Text,
  Button,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
} from '@chakra-ui/react';

import React, { useCallback, useEffect, useMemo, useState } from 'react';

import { useIntl } from 'react-intl';
import { useDropzone } from 'react-dropzone';

const baseStyle = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  padding: '20px',
  borderWidth: 2,
  borderRadius: 2,
  borderColor: '#eeeeee',
  borderStyle: 'dashed',
  backgroundColor: '#fafafa',
  color: '#bdbdbd',
  outline: 'none',
  transition: 'border .24s ease-in-out',
};

const focusedStyle = {
  borderColor: '#2196f3',
};

const acceptStyle = {
  borderColor: '#00e676',
};

const rejectStyle = {
  borderColor: '#ff1744',
};

const ModalRestore = ({ isOpen, onClose, onUpload, onRestore }) => {
  const intl = useIntl();
  const [restoreError, setRestoreError] = useState(null);
  const [restoreReady, setRestoreReady] = useState(false);

  const onDrop = useCallback((acceptedFiles) => {
    setRestoreReady(false);
    setRestoreError(null);
    acceptedFiles.forEach((file) => {
      const reader = new FileReader();

      reader.onabort = () => console.log('file reading was aborted');
      reader.onerror = () => console.log('file reading has failed');
      reader.onload = () => {
        const binaryStr = reader.result;
        const decoder = new TextDecoder('utf-8');
        const decodedString = decoder.decode(binaryStr);
        try {
          const data = JSON.parse(decodedString);
          setRestoreReady(true);
          onUpload(data);
        } catch (err) {
          setRestoreError(err.message);
        }
      };
      reader.readAsArrayBuffer(file);
    });
  }, [onUpload]);

  const {
    acceptedFiles,
    fileRejections,
    getRootProps,
    getInputProps,
    isDragActive,
    isFocused,
    isDragAccept,
    isDragReject,
    inputRef,
  } = useDropzone({
    onDrop,
    maxFiles: 1,
    accept: {
      'application/json': ['.json'],
    },
  });

  const style = useMemo(
    () => ({
      ...baseStyle,
      ...(isFocused ? focusedStyle : {}),
      ...(isDragAccept ? acceptStyle : {}),
      ...(isDragReject ? rejectStyle : {}),
    }),
    [isFocused, isDragAccept, isDragReject]
  );

  useEffect(() => {
    if (isOpen) return;
    setRestoreError();
    setRestoreReady(false);
    acceptedFiles.length = 0;
    acceptedFiles.splice(0, acceptedFiles.length);
  }, [isOpen, acceptedFiles]);

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>{intl.formatMessage({ id: 'settings.sections.extra.restore.title' })}</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <div {...getRootProps({ style })}>
            <input {...getInputProps()} />
            <p>
              {intl.formatMessage({
                id: isDragActive ? 'settings.sections.extra.restore.drop' : 'settings.sections.extra.restore.choose',
              })}
            </p>
          </div>

          {fileRejections.length > 0 && (
            <Flex mt="5">
              {fileRejections.map(({ errors }, indexDiv) => (
                <div key={indexDiv}>
                  {errors.map((e) => (
                    <Text key={e.code}>{e.message}</Text>
                  ))}
                </div>
              ))}
            </Flex>
          )}
          {restoreError && (
            <Flex mt="5">
              <Text color="red">{restoreError}</Text>
            </Flex>
          )}
          {restoreReady && (
            <Flex mt="5">
              <Text color="green">
                {intl.formatMessage({ id: 'settings.sections.extra.restore.ready' })}
              </Text>
            </Flex>
          )}
        </ModalBody>

        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={onClose}>
            {intl.formatMessage({ id: 'update.button.close' })}
          </Button>
          {restoreReady && (
            <Button colorScheme="orange" onClick={onRestore}>
              {intl.formatMessage({ id: 'settings.sections.extra.restore.action' })}
            </Button>
          )}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default ModalRestore;
