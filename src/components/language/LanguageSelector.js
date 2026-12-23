import React from 'react';
import Image from 'next/image';
import {
  Box,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Text,
  HStack,
  Icon,
  useColorModeValue,
} from '@chakra-ui/react';
import { FaGlobe } from 'react-icons/fa';
import { useRouter } from 'next/router';
import locales from '../../locales';

const languages = Object.entries(locales).map(([code, { name }]) => ({ code, name }));

const LanguageIcon = ({ lang, size = 20 }) => {
  if (lang.code === 'en') {
    return (
      <Box
        width={`${size}px`}
        height={`${size}px`}
        borderRadius="full"
        flexShrink={0}
        display="flex"
        alignItems="center"
        justifyContent="center"
        color="gray.500"
      >
        <Icon as={FaGlobe} boxSize={`${size}px`} />
      </Box>
    );
  }
  return (
    <Box
      width={`${size}px`}
      height={`${size}px`}
      borderRadius="full"
      overflow="hidden"
      flexShrink={0}
      boxShadow="0 0 0 1px rgba(0,0,0,0.1)"
    >
      <Image src={`/flags/${lang.code}.svg`} alt="" width={size} height={size} />
    </Box>
  );
};

export default function LanguageSelector() {
  const textColor = useColorModeValue('gray.600', 'white');
  const menuBg = useColorModeValue('white', 'gray.800');
  const menuHoverBg = useColorModeValue('gray.300', 'gray.700');
  const router = useRouter();
  const selectedLanguage = languages.find(lang => lang.code === router.locale) || languages[0];

  const handleLanguageChange = (lang) => {
    const { pathname, query, asPath } = router;
    router.push({ pathname, query }, asPath, { locale: lang.code });
  };

  return (
    <Menu>
      <MenuButton
        color={textColor}
        type="button"
      >
        <HStack spacing={2}>
          <LanguageIcon lang={selectedLanguage} />
          <Text lang={selectedLanguage.code}>{selectedLanguage.name}</Text>
        </HStack>
      </MenuButton>
      <MenuList bg={menuBg} maxH="70vh" overflowY="auto">
        {languages.map((lang) => (
          <MenuItem
            key={lang.code}
            onClick={() => handleLanguageChange(lang)}
            bg={menuBg}
            _hover={{ bg: menuHoverBg }}
          >
            <HStack spacing={2}>
              <LanguageIcon lang={lang} />
              <Text lang={lang.code}>{lang.name}</Text>
            </HStack>
          </MenuItem>
        ))}
      </MenuList>
    </Menu>
  );
}
