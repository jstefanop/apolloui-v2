import {
  Box,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Text,
  Flex,
  Button,
  Spinner,
  Switch,
  FormLabel,
  Input,
} from '@chakra-ui/react';
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';
import { useQuery, useLazyQuery, useMutation } from '@apollo/client';
import { useIntl } from 'react-intl';
import { PoolIcon } from '../../components/UI/Icons/PoolIcon';
import { MinerIcon } from '../../components/UI/Icons/MinerIcon';
import { NodeIcon } from '../../components/UI/Icons/NodeIcon';
import { SystemIcon } from '../../components/UI/Icons/SystemIcon';
import { MdSettings, MdHistory } from 'react-icons/md';
import { GrUserWorker } from 'react-icons/gr';
import { GET_SETTINGS_QUERY, SET_SETTINGS_QUERY } from '../../graphql/settings';
import { GET_POOLS_QUERY, UPDATE_POOLS_QUERY } from '../../graphql/pools';
import { MINER_RESTART_QUERY } from '../../graphql/miner';
import { MCU_TIMEZONE_QUERY, MCU_SET_TIMEZONE_MUTATION } from '../../graphql/mcu';
import { SOLO_RESTART_QUERY } from '../../graphql/solo';
import {
  NODE_RESTART_MUTATION,
} from '../../graphql/node';
import { sendFeedback } from '../../redux/slices/feedbackSlice';
import { SettingsProvider } from '../../components/settings/context/SettingsContext';
import PoolsTab from '../../components/settings/tabs/PoolsTab';
import MinerTab from '../../components/settings/tabs/MinerTab';
import SoloTab from '../../components/settings/tabs/SoloTab';
import NodeTab from '../../components/settings/tabs/NodeTab';
import SystemTab from '../../components/settings/tabs/SystemTab';
import ExtraTab from '../../components/settings/tabs/ExtraTab';
import LogsTab from '../../components/settings/tabs/LogsTab';
import ModalRestore from '../../components/apollo/ModalRestore';
import ModalConnectNode from '../../components/apollo/ModalConnectNode';
import _ from 'lodash';
import moment from 'moment';
import {
  getNodeErrorMessage,
  isValidBitcoinAddress,
  isCompatibleBitcoinAddress,
} from '../../lib/utils';
import { nodeSelector } from '../../redux/reselect/node';
import { mcuSelector } from '../../redux/reselect/mcu';
import { CHANGE_PASSWORD_QUERY } from '../../graphql/auth';
import { useDeviceConfig, useDeviceType } from '../../contexts/DeviceConfigContext';
import useNodeStorage from '../../hooks/useNodeStorage';
import { servicesSelector } from '../../redux/reselect/services';
import { SOLO_RESTART_FIELDS, minerRestartFieldsFor, nodeRestartNeeded, restartPlanFor, savedMessageIdFor } from '../../lib/settingsRestart';
import usePoolProfiles from '../../hooks/usePoolProfiles';
import useSettingsDraft from '../../hooks/useSettingsDraft';
import { poolFieldsChanged, suggestPoolName } from '../../lib/poolOptions';
import { buildPoolsInput } from '../../lib/poolsInput';
import { NODE_SOFTWARE_OPTIONS } from '../../lib/nodeSoftware';
import { savePendingPools } from '../../lib/savePendingPools';
import { applyTimezone } from '../../lib/applyTimezone';
import { runSteps } from '../../lib/callFailure';
import { runRestarts } from '../../lib/runRestarts';
import { isUnauthenticated } from '../../lib/authRefusal';

// These writes report their failure themselves (the form's inline alert, or the
// restore's own message): the global toast for the same error would repeat it.
const SILENT = { silentErrors: true };

const SettingsTab = () => {
  const intl = useIntl();
  const deviceType = useDeviceType();
  const { hasUsbMiners } = useDeviceConfig();
  const router = useRouter();
  const dispatch = useDispatch();
  const {
    settings,
    setSettings,
    currentSettings,
    setCurrentSettings,
    loadSettings,
    seedTimezone,
    markSaved,
    requestReplace,
    settle,
    forgetPasswordPair,
  } = useSettingsDraft();
  // Bumped once a save/restore has refetched; see the effect that settles the draft.
  const [reloadSettled, setReloadSettled] = useState(0);
  const [backupData, setBackupData] = useState();
  const [restoreData, setRestoreData] = useState();
  const [isChanged, setIsChanged] = useState(false);
  const { storage, unavailable: noNodeStorage } = useNodeStorage();
  // Whether bitcoind is actually up, which outranks what the probe thinks of the
  // drive when deciding if a save has anything to restart.
  const { data: servicesStatusData } = useSelector(servicesSelector, shallowEqual);
  const nodeServiceOnline = servicesStatusData?.node?.status === 'online';
  const minerService = servicesStatusData?.miner;
  const soloService = servicesStatusData?.solo;
  const storageUsable = storage ? !noNodeStorage : null;
  // Saved pools, and the pending "keep this one" the action bar offers. A pool
  // is worth offering to keep only when it is not already in the list — picking
  // a preset or a saved profile has nothing new to remember.
  const { profiles: poolProfiles, save: savePoolProfile } = usePoolProfiles();
  // One pending "keep this" per pool: a single flag kept whichever pool the
  // handler happened to read, which is not the one the user was looking at when
  // they turned it on. Gated on isChanged because saving a profile rides on the
  // Save button — with nothing to save there is no button to press.
  const emptySave = { enabled: false, name: '' };
  const [poolToSave, setPoolToSave] = useState({
    primary: emptySave,
    backup: emptySave,
  });
  // Per pool, not per page: one global "something changed" made editing the
  // primary offer to keep the backup pool as well.
  const poolSaveOffered = {
    primary: poolFieldsChanged(currentSettings?.pool, settings?.pool),
    backup: poolFieldsChanged(currentSettings?.backupPool, settings?.backupPool),
  };
  const [restartNeeded, setRestartNeeded] = useState(null);
  // 'miner' | 'solo' when a startup field changed but that service is stopped.
  const [restartSkipped, setRestartSkipped] = useState(null);
  const [errorForm, setErrorForm] = useState(null);
  const [isModalRestoreOpen, setIsModalRestoreOpen] = useState(false);
  // The format dialog and its progress now live at layout level (FormatTaskContext),
  // so a running format is watched — and its outcome reported — from any page, not
  // just here. The Extra tab's Format button opens it via that context.
  const [isModalConnectOpen, setIsModalConnectOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Get the current tab from the URL
  const { tab } = router.query;
  
  // Define tab mapping based on device type
  const tabMapping = deviceType === 'solo-node' ? {
    'solo': 0,
    'node': 1,
    'system': 2,
    'logs': 3,
    'extra': 4
  } : {
    'pools': 0,
    'miner': 1,
    'node': 2,
    'system': 3,
    'logs': 4,
    'extra': 5
  };

  // Get current tab index from URL
  const currentTabIndex = tabMapping[tab] || 0;

  // Node data from Redux
  const {
    data: dataNode,
    error: errorNode,
    loading: loadingNode,
  } = useSelector(nodeSelector, shallowEqual);
  const { localaddresses } = dataNode || {};
  // `sentence` is the key this helper returns; asking for one it does not left
  // the value undefined, and with it the Connect button's loading state dead.
  const { sentence: errorNodeSentence } = getNodeErrorMessage(errorNode, intl, storage);

  // Mcu data from Redux
  const { data: dataMcu } = useSelector(mcuSelector, shallowEqual);
  const { network } = dataMcu || {};

  // Calculate node address for connection modal
  const eth0 = network ? _.find(network, { name: 'eth0' }) : null;
  const wlan0 = network ? _.find(network, { name: 'wlan0' }) : null;
  const localAddress = wlan0?.address || eth0?.address;

  const nodeAddress =
    localaddresses?.length && settings?.nodeEnableTor
      ? `${localaddresses[0].address}:${localaddresses[0].port}`
      : `${localAddress}:8332`;

  // Queries
  const {
    loading: loadingSettings,
    error: errorQuerySettings,
    data: dataSettings,
    refetch: refetchSettings,
  } = useQuery(GET_SETTINGS_QUERY);

  const {
    loading: loadingPools,
    error: errorQueryPools,
    data: dataPools,
    refetch: refetchPools,
  } = useQuery(GET_POOLS_QUERY);

  const [saveSettings, { loading: loadingSave }] = useLazyQuery(
    SET_SETTINGS_QUERY,
    { fetchPolicy: 'no-cache' }
  );

  const [savePools, { loading: loadingSavePools }] = useLazyQuery(
    UPDATE_POOLS_QUERY,
    { fetchPolicy: 'no-cache' }
  );

  const [restartMiner, { loading: loadingMinerRestart }] = useLazyQuery(
    MINER_RESTART_QUERY,
    { fetchPolicy: 'no-cache' }
  );

  const [restartSolo, { loading: loadingSoloRestart }] = useLazyQuery(
    SOLO_RESTART_QUERY,
    { fetchPolicy: 'no-cache' }
  );

  // Mutations — onError noop so the awaited restart flow below cannot reject
  // unhandled; errors surface via the hook's error state like the lazy queries.
  // One restart, not a stop and then a start: a stop still queued in systemd can
  // be replaced by the start that follows it, and the node would never restart.
  const [restartNode, { loading: loadingNodeRestart }] = useMutation(
    NODE_RESTART_MUTATION,
    { onError: () => {} }
  );

  const [changeLockPassword, { loading: changeLockPasswordLoading }] =
    useLazyQuery(CHANGE_PASSWORD_QUERY, { fetchPolicy: 'no-cache' });

  // Timezone is a system setting (timedatectl), not a row in the settings table,
  // but it rides the same save/discard bar as the temperature unit: the current
  // value is seeded into `settings` so a change lights up the bar, and the save
  // handler applies it with its own mutation.
  // network-only, not no-cache: a no-cache result never lands in the cache, so
  // refetching after a save would leave the panel's own copy stale — and with it
  // the "a restart is still owed" warning it reads from the same query.
  const { data: dataTimezone, refetch: refetchTimezone } = useQuery(
    MCU_TIMEZONE_QUERY,
    { fetchPolicy: 'network-only' }
  );

  // A mutation, not a query: applying a zone is an action, and a query would be
  // free to re-fire on a re-render.
  const [setTimezone, { loading: loadingSetTimezone }] = useMutation(
    MCU_SET_TIMEZONE_MUTATION
  );

  const systemTimezone = dataTimezone?.Mcu?.timezone?.result?.timezone;

  // Handle tab change
  const handleTabChange = (index) => {
    const tabNames = deviceType === 'solo-node' 
      ? ['solo', 'node', 'system', 'logs', 'extra']
      : ['pools', 'miner', 'node', 'system', 'logs', 'extra'];
    const newTab = tabNames[index];
    router.push(`/settings/${newTab}`);
  };

  // Load initial settings
  useEffect(() => {
    if (
      loadingSettings ||
      loadingPools ||
      errorQuerySettings ||
      errorQueryPools
    )
      return;

    const {
      Pool: {
        list: {
          error: errorPools,
          result: { pools: poolsData },
        },
      },
    } = dataPools;

    const {
      Settings: {
        read: {
          error: errorSettings,
          result: { settings: settingsData },
        },
      },
    } = dataSettings;

    // Use the first pool if it exists, otherwise create a default empty pool
    const poolToUse = poolsData && poolsData.length > 0 
      ? poolsData[0] 
      : {
          enabled: true,
          url: deviceType === 'solo-node' ? 'stratum+tcp://127.0.0.1:3333' : '',
          username: '',
          password: 'x',
          index: 1,
        };

    // A second pool is the backup one: the miner takes them in index order, so
    // whatever sits after the primary is what it falls back to.
    const backupPoolToUse =
      poolsData && poolsData.length > 1
        ? poolsData[1]
        : { enabled: false, url: '', username: '', password: 'x', index: 2 };

    const finalSettings = { ...settingsData, pool: poolToUse, backupPool: backupPoolToUse };
    // Not a plain setSettings: a choice made before this answer arrived must
    // survive it (see useSettingsDraft).
    loadSettings(finalSettings);
    setBackupData({ settings: settingsData, pools: poolsData });
  }, [
    loadingSettings,
    loadingPools,
    dataSettings,
    dataPools,
    errorQuerySettings,
    errorQueryPools,
    deviceType,
    loadSettings,
  ]);

  // After the load above (declared later, so it runs after it in the same commit):
  // a save or restore whose refetch brought nothing new never loaded, and its
  // flag must not wait for the next unrelated arrival.
  useEffect(() => {
    if (reloadSettled) settle();
  }, [reloadSettled, settle]);

  // Seed the current system timezone into both baselines once it arrives, so
  // picking a different one lights up the save bar and picking the current one
  // does not. Patches instead of rebuilding, so it never wipes a pending edit.
  useEffect(() => {
    if (!systemTimezone || !currentSettings || currentSettings.timezone) return;
    seedTimezone(systemTimezone);
  }, [systemTimezone, currentSettings, seedTimezone]);

  // Detect changes and restart needs
  useEffect(() => {
    // Everything that ends up on the miner's command line: the binary reads its
    // configuration once, at startup, so a field changed here without a restart
    // is written to miner_config and then ignored by the running process.
    // Apollo III has its own tuning fields alongside the Apollo I/II ones.
    const restartMinerFields = minerRestartFieldsFor(deviceType);
    const restartSoloFields = SOLO_RESTART_FIELDS;
    const restartNodeFields = [
      'nodeEnableTor',
      'nodeUserConf',
      'nodeMaxConnections',
      'nodeAllowLan',
      'nodeSoftware',
      'nodeLimitOpReturn',
      'nodeLegacyMinFees',
      'nodeRejectOpReturn',
      'nodeRejectBareMultisig',
    ];
    const isEqual = _.isEqual(settings, currentSettings);
    
    // Whether a changed field is acted on by a restart depends on the device
    // (solo-node has the solo pool, not a miner) and on the service being up:
    // see restartPlanFor.
    const minerFieldsChanged = !_.isEqual(
      _.pick(settings, restartMinerFields),
      _.pick(currentSettings, restartMinerFields)
    );
    const soloFieldsChanged = !_.isEqual(
      _.pick(settings, restartSoloFields),
      _.pick(currentSettings, restartSoloFields)
    );

    // Not "does the drive look usable" but "is there a node to restart": see
    // lib/settingsRestart for why this flag has been wrong in both directions.
    const restartNodeNeeded = nodeRestartNeeded({
      fieldsChanged: !_.isEqual(
        _.pick(settings, restartNodeFields),
        _.pick(currentSettings, restartNodeFields)
      ),
      nodeRunning: nodeServiceOnline,
      storageUsable: storageUsable,
    });

    const plan = restartPlanFor({
      deviceType,
      minerFieldsChanged,
      soloFieldsChanged,
      nodeNeeded: restartNodeNeeded,
      minerService,
      soloService,
      hasUsbMiners,
    });

    if (!isEqual && !settings.initial) setIsChanged(true);
    if (isEqual) setIsChanged(false);
    setRestartNeeded(plan.type);
    setRestartSkipped(plan.skipped);
  }, [settings, currentSettings, deviceType, nodeServiceOnline, storageUsable, minerService, soloService, hasUsbMiners]);

  // Handle backup download
  const handleBackup = async () => {
    try {
      await refetchSettings();
      await refetchPools();

      // The saved pools are configuration like the rest, and this file is the
      // only thing that carries any of it across a reflash. Written out by
      // field: the ids are this device's, and would mean nothing on another.
      const poolProfilesBackup = poolProfiles.map(
        ({ name, url, username, password }) => ({ name, url, username, password })
      );

      const blob = new Blob(
        [JSON.stringify({ ...backupData, poolProfiles: poolProfilesBackup })],
        { type: 'application/json' }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `apollo_backup_${moment().format(
        'YYYY-MM-DD_HH-mm-ss'
      )}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      dispatch(
        sendFeedback({
          message: 'Downloading backup file, keep it safe!',
          type: 'success',
        })
      );
    } catch (error) {
      dispatch(sendFeedback({ message: error.message || String(error), type: 'error' }));
    }
  };

  // Handle restore
  const handleRestoreBackup = async () => {
    try {
      setIsSaving(true);

      const { pools, settings, poolProfiles: savedPools } = restoreData;
      delete settings.__typename;
      pools.forEach((element) => {
        delete element.__typename;
      });
      // The API refuses the whole input over a node version it no longer ships,
      // and an older backup can name one. Left out, the installed version stays.
      if (!NODE_SOFTWARE_OPTIONS.some(({ value }) => value === settings.nodeSoftware)) {
        delete settings.nodeSoftware;
      }

      // A failed write stops the restore: reporting "Restore done" over a
      // configuration that was only half written is worse than an error.
      const written = await runSteps([
        { name: 'settings', run: () => saveSettings({ variables: { input: settings }, context: SILENT }) },
        { name: 'pools', run: () => savePools({ variables: { input: { pools } }, context: SILENT }) },
      ]);
      if (!written.ok) throw new Error(written.message);

      // Backups taken before saved pools existed simply carry none. One that
      // cannot be written back is reported rather than thrown: the settings
      // above are already restored.
      let poolsNotRestored = 0;
      for (const saved of savedPools || []) {
        if (!saved?.name || !saved?.url) continue;
        const kept = await savePoolProfile({
          name: saved.name,
          url: saved.url,
          username: saved.username || null,
          password: saved.password || null,
        });
        if (!kept.ok) poolsNotRestored += 1;
      }

      // The restored values replace the working copy, pending edits included.
      requestReplace();
      await refetchSettings();
      await refetchPools();
      setReloadSettled((n) => n + 1);
      setIsModalRestoreOpen(false);
      dispatch(
        sendFeedback({
          message: poolsNotRestored
            ? intl.formatMessage({ id: 'settings.sections.extra.restore.partial' }, { count: poolsNotRestored })
            : intl.formatMessage({ id: 'settings.sections.extra.restore.done' }),
          type: poolsNotRestored ? 'error' : 'success',
        })
      );

      setIsSaving(false);
    } catch (error) {
      setIsSaving(false);
      dispatch(sendFeedback({ message: error.message || String(error), type: 'error' }));
    }
  };

  // Handle discard changes
  const handleDiscardChanges = () => {
    setSettings(currentSettings);
    setErrorForm(null);
    // The pending "keep this pool" belongs to the edit being discarded.
    setPoolToSave({ primary: emptySave, backup: emptySave });
  };

  // Handle save settings
  const handleSaveSettings = async (type) => {
    setIsSaving(true);
    setErrorForm(null);
    try {
      // Extract values from settings
      const {
        agree,
        minerMode,
        voltage,
        frequency,
        fan_low,
        fan_high,
        minerHashrate,
        fanTemp,
        fanPwm,
        apiAllow,
        customApproval,
        temperatureUnit,
        nodeRpcPassword,
        nodeEnableTor,
        nodeUserConf,
        nodeEnableSoloMining,
        nodeMaxConnections,
        nodeAllowLan,
        nodeSoftware,
        nodeLimitOpReturn,
        nodeLegacyMinFees,
        nodeRejectOpReturn,
        nodeRejectBareMultisig,
        powerLedOff,
        btcsig,
        startdiff,
        mindiff,
      } = settings;

      // Trimmed and checked in one place (lib/poolsInput), so the rules are
      // testable without this page.
      const built = buildPoolsInput(settings);
      if (built.error) {
        setIsSaving(false);
        return setErrorForm(built.error);
      }
      const { pools: poolsInput } = built;
      const { username } = built.pool;

      // Additional validation for solo mining
      if (nodeEnableSoloMining) {
        if (!isValidBitcoinAddress(username, dataNode?.chain)) {
          setIsSaving(false);
          return setErrorForm('Invalid Bitcoin address for solo mining');
        }

        if (!isCompatibleBitcoinAddress(username, dataNode?.chain)) {
          setIsSaving(false);
          return setErrorForm(
            'P2WSH and P2TR Bitcoin addresses are not valid for solo mining'
          );
        }
      }

      // Prepare inputs
      const input = {
        agree,
        minerMode,
        voltage,
        frequency,
        fan_low,
        fan_high,
        // Apollo III tuning. Null is meaningful: it tells the generator to
        // leave the flag off and let the binary use its own default.
        minerHashrate,
        fanTemp,
        fanPwm,
        apiAllow,
        customApproval,
        temperatureUnit,
        nodeRpcPassword,
        nodeEnableTor,
        nodeUserConf,
        nodeEnableSoloMining,
        nodeMaxConnections,
        nodeAllowLan,
        nodeSoftware,
        nodeLimitOpReturn,
        nodeLegacyMinFees,
        nodeRejectOpReturn,
        nodeRejectBareMultisig,
        powerLedOff,
        btcsig,
        startdiff,
        mindiff,
      };

      const changePassword =
        settings.lockPassword &&
        settings.verifyLockpassword &&
        settings.lockPassword === settings.verifyLockpassword;

      // Each write must have gone through before the next, and before any restart:
      // the calls do not reject on a GraphQL error, so a save that failed would
      // otherwise carry on to restart the miner and report it.
      // The backend refuses some passwords (line breaks, NUL): say so instead of
      // letting the bar clear as if the change had been applied.
      // What the device answers to the reload below is the truth for these
      // fields; an edit made while it is in flight is not (see useSettingsDraft).
      markSaved(settings);
      const saved = await runSteps([
        { name: 'settings', run: () => saveSettings({ variables: { input }, context: SILENT }) },
        { name: 'pools', run: () => savePools({ variables: { input: { pools: poolsInput } }, context: SILENT }) },
        ...(changePassword
          ? [
              {
                name: 'password',
                run: () =>
                  changeLockPassword({
                    variables: { input: { password: settings.lockPassword } },
                    context: SILENT,
                  }),
              },
            ]
          : []),
      ]);
      if (!saved.ok) {
        markSaved(null);
        setIsSaving(false);
        return setErrorForm(saved.message);
      }
      if (changePassword) {
        // Applied: the pair leaves the working copy and the section's own fields,
        // else the reload keeps it (the device does not carry it back) and every
        // later save would change the password again.
        forgetPasswordPair();
        setIsChanged(false);
      }

      // Timezone: a plain save, no restart of its own. Extracted for the same
      // reason as the pool step below, and it never throws either — a zone the
      // device refuses must not skip the restarts that follow.
      const { feedback: timezoneFeedback, applied: appliedTimezone } = await applyTimezone({
        wanted: settings.timezone,
        current: currentSettings?.timezone,
        setTimezone,
        refetch: refetchTimezone,
      });

      // The zone is not a row in the settings table, so refetchSettings below
      // cannot move the save bar's baseline for it — and with a cache-first
      // query returning identical data, the effect that rebuilds the baselines
      // does not even re-run. Left alone, the bar stays lit on a change that
      // was already applied until the page is reloaded.
      if (appliedTimezone) {
        setSettings((s) => ({ ...s, timezone: appliedTimezone }));
        setCurrentSettings((s) => ({ ...s, timezone: appliedTimezone }));
      }

      await refetchSettings();
      await refetchPools();
      setReloadSettled((n) => n + 1);

      // Keeping the pool is a side errand of saving, so it reports separately
      // and never fails the save: the settings are already applied by here, and
      // turning that into an error would say the opposite. Hence its own try —
      // a throw from in here escaped into the handler's catch and skipped the
      // restart below, the one step that makes the saved pool take effect.
      // Each section keeps its own pool. Sequential rather than parallel: two
      // saves racing on the same name is the one case where "last write wins"
      // would quietly drop one of them.
      // Extracted so the one place these two features meet can be tested: it
      // never throws, so a pool that could not be kept cannot skip the restarts
      // below — the step that makes the saved settings take effect.
      const poolSaveFeedback = await savePendingPools({
        pending: poolToSave,
        settings,
        offered: poolSaveOffered,
        profiles: poolProfiles,
        save: savePoolProfile,
        suggestName: suggestPoolName,
        onSaved: (profile) => ({
          message: intl.formatMessage(
            { id: 'settings.actions.save_pool_done' },
            { name: profile?.name }
          ),
          type: 'success',
        }),
        onFailed: (message) => ({ message, type: 'error' }),
      });

      setPoolToSave({ primary: emptySave, backup: emptySave });

      // Restarts, if the change needs them: only a refusal is reported (see
      // runRestarts). Then "saved" — but not on top of a step that failed: the
      // error toast says what did not happen, and "saved" beside it says the
      // opposite.
      const restartedOk = await runRestarts({
        type,
        deviceType,
        restartMiner: () => restartMiner(),
        restartSolo: () => restartSolo(),
        restartNode: () => restartNode(),
        dispatch,
      });
      if (restartedOk && !timezoneFeedback.some((m) => m.type === 'error')) {
        const savedId = savedMessageIdFor(restartSkipped);
        dispatch(
          sendFeedback({
            message: intl.formatMessage({ id: savedId || 'settings.actions.saved' }),
            type: 'success',
          })
        );
      }

      // Last, and errors after successes: feedback holds one message at a time,
      // so a pool that could not be kept has to be dispatched after the restart
      // notice above rather than under it.
      poolSaveFeedback.forEach((message) => dispatch(sendFeedback(message)));
      timezoneFeedback.forEach((message) => dispatch(sendFeedback(message)));

      setIsSaving(false);
    } catch (error) {
      markSaved(null);
      setIsSaving(false);
      dispatch(sendFeedback({ message: error.message || String(error), type: 'error' }));
    }
  };

  // Determine if saving is in progress
  const isSavingInProgress =
    isSaving ||
    loadingSave ||
    loadingSavePools ||
    loadingMinerRestart ||
    loadingSoloRestart ||
    loadingNodeRestart ||
    loadingSetTimezone ||
    changeLockPasswordLoading;

  // Errors
  if (errorQuerySettings || errorQueryPools) {
    // A refused token is settled elsewhere (the session is ended, or the read is
    // retried once the stored token catches up): show that something is under
    // way, not the raw error.
    const queryError = errorQuerySettings || errorQueryPools;
    if (queryError.graphQLErrors?.some(isUnauthenticated)) {
      return (
        <Flex justify="center" py="40px">
          <Spinner />
        </Flex>
      );
    }
    return (
      <Alert borderRadius="8px" status="error" variant="subtle">
        <Flex>
          <AlertIcon />
          <Flex direction="column">
            <AlertTitle mr="12px">{intl.formatMessage({ id: 'common.error' })}</AlertTitle>
            <AlertDescription>
              {(errorQuerySettings || errorQueryPools).message}
            </AlertDescription>
          </Flex>
        </Flex>
      </Alert>
    );
  }

  return (
    <Box>

      <ModalRestore
        isOpen={isModalRestoreOpen}
        onClose={() => setIsModalRestoreOpen(false)}
        onUpload={setRestoreData}
        onRestore={handleRestoreBackup}
        isLoading={isSaving}
      />

      <ModalConnectNode
        isOpen={isModalConnectOpen}
        onClose={() => setIsModalConnectOpen(false)}
        pass={settings?.nodeRpcPassword}
        address={nodeAddress}
      />

      {/* Save/Discard Changes Bar */}
      {isChanged && (
        <Box
          position="fixed"
          bg="brand.500"
          backgroundPosition="center"
          backgroundSize="cover"
          p="15px"
          mx="auto"
          right="0px"
          bottom={{ base: '0px' }}
          w={{
            base: '100%',
            xl: 'calc(100vw - 215px)',
          }}
          zIndex="1"
        >
          <Flex direction="row" justify="space-between">
            <Button
              colorScheme={'gray'}
              variant={'solid'}
              size={'md'}
              onClick={handleDiscardChanges}
              isDisabled={isSavingInProgress}
            >
              {intl.formatMessage({ id: 'settings.actions.discard' })}
            </Button>
            <Flex direction="row" align="center">
              {restartNeeded && (
                <Button
                  colorScheme="orange"
                  variant={'solid'}
                  size={'md'}
                  mr="4"
                  isDisabled={errorForm || isSavingInProgress}
                  onClick={() => handleSaveSettings(restartNeeded)}
                  isLoading={isSavingInProgress}
                  loadingText={intl.formatMessage({ id: 'settings.actions.saving' })}
                >
                  {intl.formatMessage({ id: 'settings.actions.save_restart' })}
                </Button>
              )}
              {!restartNeeded && (
                <Button
                  colorScheme="green"
                  variant={'solid'}
                  size={'md'}
                  isDisabled={errorForm || isSavingInProgress}
                  onClick={() => handleSaveSettings()}
                  isLoading={isSavingInProgress}
                  loadingText={intl.formatMessage({ id: 'settings.actions.saving' })}
                >
                  {intl.formatMessage({ id: 'settings.actions.save' })}
                </Button>
              )}
            </Flex>
          </Flex>
        </Box>
      )}

      <SettingsProvider
        value={{
          settings,
          setSettings,
          currentSettings,
          errorForm,
          setErrorForm,
          isChanged,
          setIsChanged,
          handleBackup,
          handleRestoreBackup,
          handleDiscardChanges,
          handleSaveSettings,
          setIsModalRestoreOpen,
          setIsModalConnectOpen,
          poolProfiles,
          poolToSave,
          setPoolToSave,
          poolSaveOffered,
        }}
      >
        <Box minH="calc(100vh - 80px)" pb={isChanged ? "80px" : "0"}>
          <Tabs
            size="md"
            isLazy
            variant={'line'}
            index={currentTabIndex}
            onChange={handleTabChange}
          >
            <Box overflowX="auto" css={{
              '&::-webkit-scrollbar': {
                display: 'none'
              },
              msOverflowStyle: 'none',
              scrollbarWidth: 'none'
            }}>
              <TabList>
                {deviceType === 'solo-node' && (
                  <Tab>
                    <Flex align="center" gap="10px">
                      <GrUserWorker />
                      <Text>{intl.formatMessage({ id: 'settings.tabs.solo' })}</Text>
                    </Flex>
                  </Tab>
                )}
                {deviceType !== 'solo-node' && (
                  <Tab>
                    <Flex align="center" gap="10px">
                      <PoolIcon />
                      <Text>{intl.formatMessage({ id: 'settings.tabs.pools' })}</Text>
                    </Flex>
                  </Tab>
                )}
                {deviceType !== 'solo-node' && (
                  <Tab>
                    <Flex align="center" gap="10px">
                      <MinerIcon />
                      <Text>{intl.formatMessage({ id: 'settings.tabs.miner' })}</Text>
                    </Flex>
                  </Tab>
                )}
                <Tab>
                  <Flex align="center" gap="10px">
                    <NodeIcon />
                    <Text>{intl.formatMessage({ id: 'settings.tabs.node' })}</Text>
                  </Flex>
                </Tab>
                <Tab>
                  <Flex align="center" gap="10px">
                    <SystemIcon />
                    <Text>{intl.formatMessage({ id: 'settings.tabs.system' })}</Text>
                  </Flex>
                </Tab>
                <Tab>
                  <Flex align="center" gap="10px">
                    <MdHistory />
                    <Text>{intl.formatMessage({ id: 'settings.tabs.logs' })}</Text>
                  </Flex>
                </Tab>
                <Tab>
                  <Flex align="center" gap="10px">
                    <MdSettings />
                    <Text>{intl.formatMessage({ id: 'settings.tabs.extra' })}</Text>
                  </Flex>
                </Tab>
              </TabList>
            </Box>

            {errorForm && (
              <Alert my="5" borderRadius={'10px'} status={'error'}>
                <AlertIcon />
                <AlertDescription>{errorForm}</AlertDescription>
              </Alert>
            )}

            <TabPanels>
              {deviceType === 'solo-node' && (
                <TabPanel>
                  <SoloTab />
                </TabPanel>
              )}
              {deviceType !== 'solo-node' && (
                <TabPanel>
                  <PoolsTab />
                </TabPanel>
              )}
              {deviceType !== 'solo-node' && (
                <TabPanel>
                  <MinerTab />
                </TabPanel>
              )}
              <TabPanel>
                <NodeTab />
              </TabPanel>
              <TabPanel>
                <SystemTab />
              </TabPanel>
              <TabPanel>
                <LogsTab />
              </TabPanel>
              <TabPanel>
                <ExtraTab />
              </TabPanel>
            </TabPanels>
          </Tabs>
        </Box>
      </SettingsProvider>
    </Box>
  );
};

export default SettingsTab;
