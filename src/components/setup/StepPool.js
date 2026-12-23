// components/setup/StepPool.js
import {
  Box,
  Button,
  Flex,
  FormLabel,
  Heading,
  Icon,
  Input,
  InputGroup,
  InputRightElement,
  Select,
  SimpleGrid,
  Stack,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import { MdOutlineRemoveRedEye } from 'react-icons/md';
import { RiEyeCloseLine } from 'react-icons/ri';
import Card from '../card/Card';
import { presetPools } from '../../lib/utils';
import { trimEdges } from '../../lib/poolOptions';
import { useIntl } from 'react-intl';

const StepPool = ({
  pool,
  setPool,
  poolUrl,
  setPoolUrl,
  poolUsername,
  setPoolUsername,
  poolPassword,
  setPoolPassword,
  poolError,
  setPoolError,
  handleSetupPool,
  handleChangePool,
  showPassword,
  setShowPassword,
  error,
  setStep,
  skipMiningType = false,
}) => {
  const intl = useIntl();

  // The options are keyed by position, so the select has to be told a position
  // too. It was given `pool.id`, which the presets do not have at all and which
  // is 'custom' for the one that does — so nothing ever matched an option and
  // the dropdown went blank the moment anything was chosen.
  //
  // By name, not by object identity: the chosen pool travels through the page's
  // state and comes back as a prop, and matching on the value survives that.
  // A stable id on each preset, like the settings panel's keys, would be the
  // better shape — that is a change to shared data, not to this select.
  const selectedIndex = pool ? presetPools.findIndex((item) => item.name === pool.name) : -1;

  
  // Theme colors
  const headingColor = useColorModeValue('white', 'white');
  const labelColor = useColorModeValue('brand.800', 'white');
  const iconColor = useColorModeValue('gray.500', 'gray.400');
  const buttonColor = useColorModeValue('gray.400', 'brand.300');

  return (
    <Flex
      flexDir="column"
      alignItems="center"
      mx="auto"
      w={{ base: '100%', lg: '80%' }}
    >
      <Box alignSelf="flex-start">
        <Heading color={headingColor} fontSize="42px" mt="10">
          {intl.formatMessage({ id: 'setup.pool.title' })}
        </Heading>
      </Box>

      <Card
        h="max-content"
        mx="auto"
        mt="40px"
        mb="50px"
        p={{ base: '20px', md: '80px' }}
      >
        <form onSubmit={handleSetupPool}>
          <Stack spacing="20px">
            <SimpleGrid columns={{ base: 1, md: 2 }} gap="20px">
              <Flex direction="column">
                <FormLabel htmlFor="poolPreset" color={labelColor} fontWeight="bold">
                  {intl.formatMessage({ id: 'setup.pool.select_label' })} *
                </FormLabel>
                <Select
                  id="poolPreset"
                  onChange={handleChangePool}
                  value={selectedIndex >= 0 ? String(selectedIndex) : ''}
                  fontSize="sm"
                  size="lg"
                  variant="auth"
                  label={intl.formatMessage({ id: 'setup.pool.select_label' })}
                >
                  <option value=""></option>
                  {presetPools.map((item, i) => (
                    <option value={i} key={i}>
                      {item.id === 'custom' ? intl.formatMessage({ id: 'setup.pool.custom' }) : item.name}
                    </option>
                  ))}
                </Select>
              </Flex>

              <Flex direction="column">
                <FormLabel htmlFor="poolUrl" color={labelColor} fontWeight="bold">
                  {intl.formatMessage({ id: 'setup.pool.url_label' })} *
                </FormLabel>
                <Input
                  id="poolUrl"
                  value={poolUrl}
                  onChange={(e) => setPoolUrl(e.target.value)}
                  onBlur={(e) => setPoolUrl(trimEdges(e.target.value))}
                  isInvalid={poolError}
                  isDisabled={pool?.id !== 'custom'}
                  fontWeight="500"
                  color={'secondaryGray.800'}
                  placeholder={intl.formatMessage({ id: 'setup.pool.url_placeholder' })}
                  _placeholder={{
                    fontWeight: '400',
                    color: 'secondaryGray.800',
                  }}
                  h="46px"
                  maxh="46px"
                />
              </Flex>

              <Flex direction="column">
                <FormLabel htmlFor="poolUsername" color={labelColor} fontWeight="bold">
                  {intl.formatMessage({ id: 'setup.pool.username_label' })} *
                </FormLabel>
                <Input
                  id="poolUsername"
                  value={poolUsername}
                  onChange={(e) => setPoolUsername(e.target.value)}
                  onBlur={(e) => setPoolUsername(trimEdges(e.target.value))}
                  isInvalid={poolError && !poolUsername}
                  fontWeight="500"
                  color={'secondaryGray.800'}
                  placeholder={intl.formatMessage({ id: 'setup.pool.username_placeholder' })}
                  _placeholder={{
                    fontWeight: '400',
                    color: 'secondaryGray.800',
                  }}
                  h="44px"
                  maxh="44px"
                />
              </Flex>

              <Flex direction="column">
                <FormLabel htmlFor="poolPassword" color={labelColor} fontWeight="bold">
                  {intl.formatMessage({ id: 'setup.pool.password_label' })} *
                </FormLabel>
                <InputGroup>
                  <Input
                    id="poolPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={poolPassword}
                    onChange={(e) => setPoolPassword(e.target.value)}
                    isInvalid={poolError && !poolPassword}
                    fontWeight="500"
                    color={'secondaryGray.800'}
                    placeholder={intl.formatMessage({ id: 'setup.pool.password_placeholder' })}
                    _placeholder={{
                      fontWeight: '400',
                      color: 'secondaryGray.800',
                    }}
                    h="44px"
                    maxh="44px"
                  />
                  <InputRightElement>
                    <Icon
                      as={showPassword ? RiEyeCloseLine : MdOutlineRemoveRedEye}
                      color={iconColor}
                      cursor="pointer"
                      onClick={() => setShowPassword(!showPassword)}
                    />
                  </InputRightElement>
                </InputGroup>
              </Flex>
            </SimpleGrid>
          </Stack>

          {poolError && (
            <Text color="red.500" mt="20px">
              {poolError}
            </Text>
          )}

          <Flex justify="space-between" mt="40px">
            <Button bg={buttonColor} onClick={() => setStep(skipMiningType ? 1 : 2)}>
              {intl.formatMessage({ id: 'setup.common.previous' })}
            </Button>
            <Button bg={buttonColor} type="submit">
              {intl.formatMessage({ id: 'setup.common.next' })}
            </Button>
          </Flex>

          {error && (
            <Text color="red" mt="4">
              {error}
            </Text>
          )}
        </form>
      </Card>
    </Flex>
  );
};

export default StepPool;
