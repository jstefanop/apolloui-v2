import React, { useState } from 'react';
import {
  Box,
  Flex,
  Text,
  Badge,
  Icon,
  Divider,
  Textarea,
  Input,
  InputGroup,
  InputLeftAddon,
  Alert,
  AlertIcon,
  AlertDescription,
  useColorModeValue,
} from '@chakra-ui/react';
import { useIntl } from 'react-intl';
import { MdSettings, MdCheck, MdPolicy } from 'react-icons/md';
import { NodeIcon } from '../../UI/Icons/NodeIcon';
import PanelCard from '../../UI/PanelCard';
import PanelCardNode from '../../UI/PanelCardNode';
import SimpleCard from '../../UI/SimpleCard';
import SimpleSwitchSettingsItem from '../../UI/SimpleSwitchSettingsItem';
import { useNodeSettings } from '../hooks/useNodeSettings';
import { useSettings } from '../context/SettingsContext';
import { useSelector, shallowEqual } from 'react-redux';
import { nodeSelector } from '../../../redux/reselect/node';
import { getNodeErrorMessage } from '../../../lib/utils';
import { getGroupedNodeSoftware } from '../../../lib/nodeSoftware';
import useNodeStorage from '../../../hooks/useNodeStorage';

const NodeSettings = () => {
  const intl = useIntl();
  const { settings, currentSettings, setIsModalConnectOpen } = useSettings();
  const {
    nodeTorMode,
    nodeAllowLan,
    nodeSoftware,
    nodeMaxConnections,
    nodeUserConf,
    nodePolicySwitches,
    errorDisallowedNodeConf,
    handleSwitchNodeTorMode,
    handleNodeAllowLan,
    handleNodePolicySwitch,
    handleNodeSoftwareChange,
    handleNodeMaxConnections,
    handleUserConfChange,
  } = useNodeSettings();

  // Advanced is not saved. Until it is clicked it is open when the saved settings
  // use a policy switch or a custom config; the saved ones, so the cards do not
  // close while the user turns things off.
  const [advanced, setAdvanced] = useState(null);
  const showAdvanced =
    advanced ??
    (!!currentSettings?.nodeUserConf?.trim() ||
      nodePolicySwitches.some(({ id }) => currentSettings?.[id]));
  const advancedItem = {
    id: 'nodeAdvanced',
    color: 'green',
    title: intl.formatMessage({ id: 'settings.sections.node.advanced.title' }),
    description: intl.formatMessage({ id: 'settings.sections.node.advanced.description' }),
    selected: showAdvanced,
  };

  const textColor = useColorModeValue('brands.900', 'white');
  const sliderTextColor = useColorModeValue('secondaryGray.800', 'gray.300');
  const inputTextColor = useColorModeValue('gray.900', 'gray.300');
  const bgColor = useColorModeValue('white', 'navy.800');

  // Node software selector styling
  const swGroups = getGroupedNodeSoftware();
  const swSelectedBg = useColorModeValue('brand.500', 'brand.400');
  const swIdleBg = useColorModeValue('white', 'navy.700');
  const swIdleBorder = useColorModeValue('secondaryGray.400', 'whiteAlpha.300');
  const swIdleText = useColorModeValue('secondaryGray.900', 'gray.200');
  const swGroupLabel = useColorModeValue('secondaryGray.600', 'gray.400');

  // The fields stay editable — what is saved here is what the node will run with
  // once it has a drive — but nothing on this tab takes effect until then, and
  // the save button drops its "& Restart" accordingly.
  const { storage, unavailable: noStorage, state: storageState } = useNodeStorage();

  // Node data from Redux
  const { data: dataNode, error: errorNode, loading: loadingNode } = useSelector(nodeSelector, shallowEqual);
  // `sentence`, the key the helper actually returns: destructuring the name it
  // does not return left this permanently undefined, so the Connect button below
  // never went into its loading state and opened a dialog full of RPC details
  // for a node that is not answering.
  const { sentence: errorNodeSentence } = getNodeErrorMessage(errorNode, intl, storage);

  // Handle button click to open connect modal
  const handleButtonClick = () => {
    setIsModalConnectOpen(true);
  };

  // The toggles promise a restart to apply. That is true only when there is a
  // node to restart, so the note is appended here rather than baked into the
  // translated description.
  const withRestartNote = (item) =>
    noStorage
      ? item
      : {
          ...item,
          description: `${item.description} ${intl.formatMessage({
            id: 'settings.sections.node.restart_note',
          })}`,
        };

  return (
    <>
      {/* Main Node Settings Panel */}
      <PanelCardNode
        title={intl.formatMessage({ id: 'settings.sections.node.title' })}
        description={intl.formatMessage({ id: 'settings.sections.node.description' })}
        textColor={textColor}
        icon={NodeIcon}
        handleButtonClick={handleButtonClick}
        buttonText={intl.formatMessage({ id: 'settings.sections.node.connect' })}
        buttonLoading={
          !settings?.nodeAllowLan ||
          errorNodeSentence ||
          loadingNode
        }
        mb={'20px'}
      >
        {noStorage && (
          <Alert status="info" borderRadius="10px" mx="24px" mt="16px" w="auto">
            <AlertIcon />
            <AlertDescription fontSize="sm">
              {intl.formatMessage({ id: `node.storage.${storageState}` })}
              {storageState !== 'not-installed' &&
                ` ${intl.formatMessage({ id: 'settings.sections.node.storage_note' })}`}
            </AlertDescription>
          </Alert>
        )}
        <SimpleCard title={intl.formatMessage({ id: 'settings.sections.node.software.title' })} textColor={textColor}>
          <Flex direction="column" gap="20px" mt={4}>
            {swGroups.map((group) => (
              <Box key={group.id}>
                <Text
                  fontSize="xs"
                  fontWeight="bold"
                  color={swGroupLabel}
                  mb="10px"
                  textTransform="uppercase"
                  letterSpacing="0.6px"
                >
                  {group.label}
                </Text>
                <Flex wrap="wrap" gap="10px">
                  {group.options.map((opt) => {
                    const isSelected = opt.value === nodeSoftware;
                    return (
                      <Flex
                        key={opt.value}
                        as="button"
                        type="button"
                        onClick={() => handleNodeSoftwareChange(opt.value)}
                        align="center"
                        justify="center"
                        gap="8px"
                        h="46px"
                        px="16px"
                        borderRadius="14px"
                        border="2px solid"
                        borderColor={isSelected ? swSelectedBg : swIdleBorder}
                        bg={isSelected ? swSelectedBg : swIdleBg}
                        color={isSelected ? 'white' : swIdleText}
                        fontWeight="600"
                        boxShadow={isSelected ? 'md' : 'none'}
                        transition="all 0.15s ease"
                        _hover={{
                          borderColor: swSelectedBg,
                          transform: 'translateY(-1px)',
                        }}
                      >
                        {isSelected && <Icon as={MdCheck} w="18px" h="18px" />}
                        <Text fontSize="md" lineHeight="1">
                          {opt.version}
                        </Text>
                        {opt.isDefault && (
                          <Badge
                            colorScheme={isSelected ? 'whiteAlpha' : 'gray'}
                            variant={isSelected ? 'solid' : 'subtle'}
                            borderRadius="full"
                            fontSize="0.6rem"
                            px="6px"
                          >
                            {intl.formatMessage({ id: 'settings.sections.node.software.default' })}
                          </Badge>
                        )}
                      </Flex>
                    );
                  })}
                </Flex>
              </Box>
            ))}
          </Flex>
        </SimpleCard>

        <Divider mb="10px" mt="10px" />

        <SimpleSwitchSettingsItem
          item={withRestartNote(nodeTorMode)}
          textColor={textColor}
          sliderTextColor={sliderTextColor}
          handleSwitch={handleSwitchNodeTorMode}
        />
        {settings.nodeEnableSoloMining && nodeTorMode.selected && (
          <Alert mt="5" borderRadius={'10px'} status={'error'}>
            <AlertIcon />
            <AlertDescription>
              {intl.formatMessage({ id: 'settings.sections.node.solo_mining_warning' })}
            </AlertDescription>
          </Alert>
        )}

        <Divider mb="10px" />

        <SimpleSwitchSettingsItem
          item={withRestartNote(nodeAllowLan)}
          textColor={textColor}
          sliderTextColor={sliderTextColor}
          handleSwitch={handleNodeAllowLan}
        />

        <Divider mb="10px" />

        <SimpleCard title={intl.formatMessage({ id: 'settings.sections.node.extra_options' })} textColor={textColor}>
          <InputGroup mt={4}>
            <InputLeftAddon>{intl.formatMessage({ id: 'settings.sections.node.max_connections' })}</InputLeftAddon>
            <Input
              color={inputTextColor}
              name="nodeMaxConnections"
              type="number"
              placeholder={64}
              value={nodeMaxConnections}
              onChange={handleNodeMaxConnections}
              width="90px"
            />
          </InputGroup>
        </SimpleCard>

        <Divider mb="10px" />

        <SimpleSwitchSettingsItem
          item={advancedItem}
          textColor={textColor}
          sliderTextColor={sliderTextColor}
          handleSwitch={() => setAdvanced(!showAdvanced)}
        />
      </PanelCardNode>

      {showAdvanced && (
        <Box>
          {/* Mempool Policy Panel */}
          <PanelCard
            title={intl.formatMessage({ id: 'settings.sections.node.mempool_policy.title' })}
            description={intl.formatMessage({ id: 'settings.sections.node.mempool_policy.description' })}
            textColor={textColor}
            icon={MdPolicy}
            mb={'20px'}
          >
            {['core28', 'strict'].map((group, g) => (
              <Box key={group}>
                {g > 0 && <Divider mb="10px" />}
                <Text
                  px="24px"
                  pt="16px"
                  fontSize="xs"
                  fontWeight="bold"
                  color={swGroupLabel}
                  textTransform="uppercase"
                  letterSpacing="0.6px"
                >
                  {intl.formatMessage({ id: `settings.sections.node.mempool_policy.${group}` })}
                </Text>
                {nodePolicySwitches
                  .filter((item) => item.group === group)
                  .map((item, i) => (
                    <Box key={item.id}>
                      {i > 0 && <Divider mb="10px" />}
                      <SimpleSwitchSettingsItem
                        item={withRestartNote(item)}
                        textColor={textColor}
                        sliderTextColor={sliderTextColor}
                        handleSwitch={handleNodePolicySwitch}
                      />
                    </Box>
                  ))}
              </Box>
            ))}
          </PanelCard>

          {/* Bitcoin Node Configuration Panel */}
          <SimpleCard
            title={intl.formatMessage({ id: 'settings.sections.node.node_config.title' })}
            description={intl.formatMessage({ id: 'settings.sections.node.node_config.description' })}
            textColor={textColor}
            icon={MdSettings}
            mb={'20px'}
            bg={bgColor}
          >
            <Textarea
              value={settings.nodeUserConf || ''}
              onChange={handleUserConfChange}
              mt="4"
              minH="200px"
            />

            {errorDisallowedNodeConf && (
              <Alert mt="5" borderRadius={'10px'} status={'warning'}>
                <AlertIcon />
                <AlertDescription>
                  {intl.formatMessage(
                    { id: 'settings.sections.node.node_config.disallowed' },
                    { options: JSON.stringify(errorDisallowedNodeConf) }
                  )}
                </AlertDescription>
              </Alert>
            )}
          </SimpleCard>
        </Box>
      )}
    </>
  );
};

export default NodeSettings;