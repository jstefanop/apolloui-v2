import NextImage from 'next/image'

// Chakra imports
import { Flex, useColorMode, useColorModeValue } from '@chakra-ui/react';

// Custom components
import Logo from '../../../assets/img/logo.png';
import LogoWhite from '../../../assets/img/logo_white.png';

export function SidebarBrand({ white = false }) {
  //   Chakra color mode
  let logoColor = useColorModeValue('navy.700', 'white');
  const { colorMode } = useColorMode();

  return (
    <Flex align='center' direction='column'>
      <NextImage src={white || colorMode !== 'light' ? LogoWhite : Logo} style={{width: '180px', marginBottom: '24px'}} alt="Logo" />
    </Flex>
  );
}

export default SidebarBrand;
