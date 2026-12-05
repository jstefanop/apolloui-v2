import packageJson from '../../package.json';
import { MdOutlineUsb } from 'react-icons/md';
import { CgServer } from 'react-icons/cg';
import { Icon, useColorModeValue } from '@chakra-ui/react';
import _ from 'lodash';

export const displayHashrate = (
  hashrate,
  unit = 'h',
  withUnit = true,
  precision = 2,
  returnObject = false
) => {
  const hashrateUnits = [
    'H/s',
    'KH/s',
    'MH/s',
    'GH/s',
    'TH/s',
    'PH/s',
    'EH/s',
    'ZH/s',
  ];
  precision = typeof precision === 'number' ? precision : 2;
  let i = hashrateUnits.indexOf(unit);
  while (i > 0) {
    hashrate *= 1000;
    i--;
  }
  i = 0;
  while (hashrate >= 1000 && i < hashrateUnits.length - 1) {
    hashrate /= 1000;
    i++;
  }

  return withUnit
    ? `${parseFloat(hashrate).toFixed(precision)} ${hashrateUnits[i]}`
    : returnObject
    ? {
        value: parseFloat(parseFloat(hashrate).toFixed(precision)),
        unit: hashrateUnits[i],
      }
    : parseFloat(parseFloat(hashrate).toFixed(precision));
};

export const convertHashrateStringToValue = (hashrateString, unit = 'GH/s') => {
  if (!hashrateString) return 0;
  let hashValue = parseFloat(hashrateString);
  let multiplier = 1;

  // Find the multiplier
  if (hashrateString.toUpperCase().includes('K')) {
    multiplier = 1e3;
  } else if (hashrateString.toUpperCase().includes('M')) {
    multiplier = 1e6;
  } else if (hashrateString.toUpperCase().includes('G')) {
    multiplier = 1e9;
  } else if (hashrateString.toUpperCase().includes('T')) {
    multiplier = 1e12;
  } else if (hashrateString.toUpperCase().includes('P')) {
    multiplier = 1e15;
  } else if (hashrateString.toUpperCase().includes('E')) {
    multiplier = 1e18;
  } else if (hashrateString.toUpperCase().includes('Z')) {
    multiplier = 1e21;
  }

  switch (unit.toUpperCase()) {
    case 'H/S':
      return hashValue * multiplier;
    case 'KH/S':
      return (hashValue * multiplier) / 1e3;
    case 'MH/S':
      return (hashValue * multiplier) / 1e6;
    case 'GH/S':
      return (hashValue * multiplier) / 1e9;
    case 'TH/S':
      return (hashValue * multiplier) / 1e12;
    case 'PH/S':
      return (hashValue * multiplier) / 1e15;
    case 'EH/S':
      return (hashValue * multiplier) / 1e18;
    case 'ZH/S':
      return (hashValue * multiplier) / 1e21;
    default:
      return (hashValue * multiplier) / 1e9;
  }
};

// `approx` prefixes the reading with "about". On by default because rounding to
// one decimal is an approximation and most callers have room to say so — but a
// quarter-row card does not, and "About 110.0 trillion" clipped to "About 110.0
// t…" says less than the same number without the word.
export const numberToText = (num, intl, approx = true) => {
  if (num < 1e6)
    return `${Math.ceil(num)}`; // Less than 1 million

  const units = [
    { value: 1e12, name: intl.formatMessage({ id: 'utils.units.trillions' }) },
    { value: 1e9, name: intl.formatMessage({ id: 'utils.units.billions' }) },
    { value: 1e6, name: intl.formatMessage({ id: 'utils.units.millions' }) },
  ];

  for (const unit of units) {
    if (num >= unit.value) {
      const value = (num / unit.value).toFixed(1);
      const reading = `${value} ${unit.name}`;
      return approx
        ? `${intl.formatMessage({ id: 'utils.about' })} ${reading}`
        : reading;
    }
  }

  return `${Math.ceil(num)}`; // Fallback for very small numbers
};

export const percentColor = (value) => {
  return value <= 40
    ? '#03a9f4'
    : value <= 55
    ? '#8bc34a'
    : value <= 70
    ? '#ffab00'
    : value <= 85
    ? '#ff5722'
    : '#f44336';
};

export const bytesToSize = (bytes, decimals = 2, withUnits = true) => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))}${
    withUnits ? ' ' + sizes[i] : ''
  }`;
};

export const tempColor = (value) => {
  if (value && value < 60) return 'primary';
  else if (value >= 60 && value < 75) return 'success';
  else if (value >= 75 && value < 85) return 'warning';
  else if (value >= 85) return 'danger';
};

export const powerColor = (value) => {
  if (value && value < 200) return 'primary';
  else if (value >= 200 && value < 250) return 'success';
  else if (value >= 250 && value < 300) return 'warning';
  else if (value >= 300) return 'danger';
};

export const minerModeIcon = (mode) => {
  switch (mode) {
    case 'eco':
      return 'fa-leaf';
    case 'balanced':
      return 'fa-balance-scale';
    case 'turbo':
      return 'fa-rocket';
    case 'custom':
      return 'fa-diagnoses';
    default:
      return 'fa-leaf';
  }
};

export const convertTemp = (celsius, unit, addUnit) => {
  let temp = celsius || 0;
  if (unit === 'f') temp = (temp * 9) / 5 + 32;
  if (addUnit) return temp.toFixed(2) + '°' + unit.toUpperCase();
  return parseFloat(temp.toFixed(2));
};

// Address prefixes per chain the node reports: the first character of a legacy
// address and the bech32 prefix. An unknown chain is checked as mainnet.
const ADDRESS_PREFIXES = {
  main: { legacy: '13', bech32: 'bc1' },
  testnet4: { legacy: 'mn2', bech32: 'tb1' },
  regtest: { legacy: 'mn2', bech32: 'bcrt1' },
};

const addressPrefixes = (chain) =>
  ADDRESS_PREFIXES[chain] || ADDRESS_PREFIXES.main;

export const isValidBitcoinAddress = (address, chain = 'main') => {
  // Separate the main address from the additional string if it exists
  const [mainAddress, additionalString] = address.split('.');
  const { legacy, bech32 } = addressPrefixes(chain);

  // Regex for valid Bitcoin addresses:
  // - legacy and segwit (P2PKH, P2SH)
  // - bech32 (P2WPKH, P2WSH, P2TR)
  const addressRegex = new RegExp(
    `^[${legacy}][a-zA-HJ-NP-Z0-9]{25,34}$|^${bech32}[a-zA-HJ-NP-Z0-9]{39,60}$`
  );

  // Validate the main address
  if (!addressRegex.test(mainAddress)) {
    return false;
  }

  // If there's an additional string, ensure it contains only alphanumeric characters
  if (additionalString && !/^[a-zA-Z0-9]+$/.test(additionalString)) {
    return false;
  }

  return true;
};

export const isTaprootAddress = (address) => {
  // Separate the main address from the additional string if it exists
  const [mainAddress, additionalString] = address.split('.');

  // Pattern for Bitcoin Taproot address (bc1p with 38 additional characters)
  const taprootPattern = /^bc1p[0-9a-zA-Z]{38}$/;

  // Validate the main address
  if (!taprootPattern.test(mainAddress)) {
    return false;
  }

  // If there's an additional string, ensure it contains only alphanumeric characters
  if (additionalString && !/^[a-zA-Z0-9]+$/.test(additionalString)) {
    return false;
  }

  return true;
};

export const isCompatibleBitcoinAddress = (address, chain = 'main') => {
  // Separate the main address from the additional string if it exists
  const [mainAddress, additionalString] = address.split('.');
  const { bech32 } = addressPrefixes(chain);
  const dataLength = mainAddress.length - bech32.length;

  // Validate the main address
  if (mainAddress.startsWith(`${bech32}q`)) {
    // P2WPKH (Bech32)
    if (dataLength === 39) {
      return true;
      // P2WSH (Bech32)
    } else if (dataLength === 59) {
      return false;
    }
    // P2TR (Taproot)
  } else if (mainAddress.startsWith(`${bech32}p`) && dataLength === 59) {
    return false;
  }

  // If there's an additional string, ensure it contains only alphanumeric characters
  if (additionalString && !/^[a-zA-Z0-9]+$/.test(additionalString)) {
    return false;
  }

  return true;
};

export const presetPools = [
  {
    name: 'Ocean.xyz',
    url: 'stratum+tcp://mine.ocean.xyz:3334',
    webUrl: 'https://www.ocean.xyz/',
  },
  {
    name: 'Braiins',
    url: 'stratum+tcp://stratum.braiins.com:3333',
    webUrl: 'https://braiins.com/pool',
  },
  {
    id: 'custom',
    name: 'Setup Custom Pool',
  },
];

export const shortenBitcoinAddress = (address, chars = 5) => {
  if (!address) return null;
  if (address.length <= chars * 2) {
    return address; // Return the address unchanged if it's already shorter or equal to 10 characters
  } else {
    const prefix = address.substring(0, chars);
    const suffix = address.substring(address.length - chars);
    return prefix + '...' + suffix;
  }
};

export const getVersionFromPackageJson = () => {
  try {
    // Return the version
    const version = packageJson.version;
    return version;
  } catch (error) {
    console.error(
      'Error reading the package.json file. Make sure the file exists and is valid JSON.',
      error
    );
    return null;
  }
};

export const getNodeErrorMessage = (error, intl, storage = null) => {
  let parsedError;
  let sentence = null;
  let type = 'warning';

  // Nothing to report while the node is answering. The storage probe is not
  // infallible — a drive mounted from a path it does not recognise reads as
  // unusable — and it must not put an error over a node that is plainly working.
  if (!error?.length) return { sentence, type };

  // A device with nowhere to put a blockchain has not failed — it is missing a
  // part. Said instead of the RPC error, because the refused connection is a
  // CONSEQUENCE: reporting it hands the user a symptom and hides the cause.
  // `no-drive` is stated as "not detected", never "not installed": a disk seated
  // badly or dead looks exactly the same from here. `not-installed` is only used
  // on a chassis that has no drive slot at all.
  if (storage && storage.state && storage.state !== 'ready' && storage.state !== 'unknown') {
    const id = `node.storage.${storage.state}`;
    return {
      sentence: intl ? intl.formatMessage({ id }) : id,
      // Nothing is broken when a drive was never fitted; the other states are
      // something the user can act on.
      type: storage.state === 'no-drive' || storage.state === 'not-installed' ? 'info' : 'warning',
      storageState: storage.state,
    };
  }

  // Default message if intl is not provided
  const getMessage = (id, values = {}) => {
    if (!intl) return id;
    return intl.formatMessage({ id }, values);
  };

  // Extract error from first error object
  const firstError = error[0];
  
  // Check for RPC error structure: data.error.message
  let errorMessage = firstError.message;
  let errorCode = firstError.code;
  
  if (firstError.data?.error?.message) {
    errorMessage = firstError.data.error.message;
    errorCode = firstError.data.error.code || errorCode;
  }

  parsedError = errorMessage || errorCode || getMessage('node.error.unknown');
  sentence = getMessage('node.error.stats', { error: parsedError });

  if (errorCode === 'ECONNREFUSED' || firstError.code === 'ECONNREFUSED') {
    sentence = getMessage('node.error.connection_refused');
  }

  if (errorCode === 'ERR_BAD_RESPONSE' || firstError.code === 'ERR_BAD_RESPONSE') {
    sentence = getMessage('node.error.bad_response');
  }

  if (firstError.type === 'authentication') {
    sentence = getMessage('node.error.waiting_response');
    type = 'info';
  }

  // Check for code -28 (can be string or number)
  if (errorCode === '-28' || errorCode === -28 || firstError.code === '-28' || firstError.code === -28) {
    sentence = errorMessage || getMessage('node.error.starting_up');
    type = 'info';
  }

  // If we have a message from data.error.message, use it directly
  if (firstError.data?.error?.message) {
    sentence = errorMessage;
    // Set type based on error code if available
    if (errorCode === '-28' || errorCode === -28) {
      type = 'info';
    }
  }

  return { sentence, type };
};

export const getMinerHashboardType = (comport) => {
  if (comport && comport.includes('ttyS1')) {
    return (
      <>
        Internal <Icon as={CgServer} ml="2" />
      </>
    );
  }
  return (
    <>
      External <Icon as={MdOutlineUsb} ml="2" />
    </>
  );
};

export const filterRecentShares = (dataArray, intervalInSeconds) => {
  const currentTimeInSeconds = Math.floor(Date.now() / 1000);
  const cutoffTimeInSeconds = currentTimeInSeconds - intervalInSeconds;

  return _.filter(dataArray, (item) => item.lastshare >= cutoffTimeInSeconds);
};

export const workerIsActive = (lastshare, intervalInSeconds) => {
  const currentTimeInSeconds = Math.floor(Date.now() / 1000);
  const cutoffTimeInSeconds = currentTimeInSeconds - intervalInSeconds;

  return lastshare >= cutoffTimeInSeconds;
};

export const capitalizeFirstLetter = (val) => {
  return String(val).charAt(0).toUpperCase() + String(val).slice(1);
};

export const formatTemperature = (tempCelsius, unit = 'c', precision = 1) => {
  if (tempCelsius === null || tempCelsius === undefined) return 'n.a.';

  if (unit === 'f') {
    // Convert to Fahrenheit: (°C × 9/5) + 32 = °F
    const tempFahrenheit = (tempCelsius * 9) / 5 + 32;
    return `${tempFahrenheit.toFixed(precision)}°F`;
  }

  // Default or 'C' unit
  return `${tempCelsius.toFixed(precision)}°C`;
};

// Miner modes are identifiers — super_eco, eco — because a GraphQL enum cannot
// contain a hyphen. Underscores are an artefact of that, not something to show
// someone: display them as words.
export const formatMinerMode = (mode) =>
  typeof mode === 'string' ? mode.replace(/_/g, ' ').toUpperCase() : '';

export const calculateWattsPerTh = (powerWatts, hashrateTh) => {
  // Coerced and range-checked rather than trusted: callers pass values straight
  // from the miner, and a restarting board reports watts before it reports any
  // hashrate. Returning NaN or Infinity here surfaces as "NaN" in the UI.
  const watts = Number(powerWatts);
  const hashrate = Number(hashrateTh);
  if (!isFinite(watts) || !isFinite(hashrate) || hashrate === 0) return 0;

  const wattsPerTh = watts / hashrate;
  return isFinite(wattsPerTh) ? Math.round(wattsPerTh * 100) / 100 : 0;
};

export const calculatePerBlockChance = (
  hashrateInGhs,
  networkHashrateInHashes
) => {
  if (!hashrateInGhs || !networkHashrateInHashes) return null;
  // Convert hashrate to hashes per second
  const hashrateInHashes = hashrateInGhs * 1e9;
  // Calculate probability (1 in X format)
  return (networkHashrateInHashes / hashrateInHashes);
};

export const calculateDailyChance = (
  hashrateInGhs,
  networkHashrateInHashes
) => {
  if (!hashrateInGhs || !networkHashrateInHashes) return null;
  const perBlockChance = calculatePerBlockChance(hashrateInGhs, networkHashrateInHashes);
  return perBlockChance / 144; // 144 blocks per day
};

export const calculateMonthlyChance = (
  hashrateInGhs,
  networkHashrateInHashes
) => {
  if (!hashrateInGhs || !networkHashrateInHashes) return null;
  const perBlockChance = calculatePerBlockChance(hashrateInGhs, networkHashrateInHashes);
  return perBlockChance / (144 * 30); // 144 blocks per day * 30 days
};

export const calculateYearlyChance = (
  hashrateInGhs,
  networkHashrateInHashes
) => {
  if (!hashrateInGhs || !networkHashrateInHashes) return null;
  const perBlockChance = calculatePerBlockChance(hashrateInGhs, networkHashrateInHashes);
  return perBlockChance / (144 * 365); // 144 blocks per day * 365 days
};

export const flattenMessages = (nestedMessages, prefix = '') => {
  return Object.keys(nestedMessages).reduce((messages, key) => {
    const value = nestedMessages[key];
    const prefixedKey = prefix ? `${prefix}.${key}` : key;

    if (typeof value === 'string') {
      messages[prefixedKey] = value;
    } else {
      Object.assign(messages, flattenMessages(value, prefixedKey));
    }

    return messages;
  }, {});
};

export const dailyChanceRanges = [
  { max: 1000, color: 'green.700', bars: 5 },
  { max: 5000, color: 'green.400', bars: 5 },
  { max: 10000, color: 'green.200', bars: 5 },
  { max: 100000, color: 'blue.600', bars: 4 },
  { max: 300000, color: 'blue.400', bars: 4 },
  { max: 500000, color: 'blue.200', bars: 4 },
  { max: 1000000, color: 'orange.200', bars: 3 },
  { max: 10000000, color: 'orange.400', bars: 2 },
  { max: Infinity, color: 'red.600', bars: 1 },
];

export const useDailyChanceVisualization = (chance) => {
  const textColor = useColorModeValue('brand.900', 'white');
  
  if (!chance)
    return { text: 'N/A', color: 'gray.500', bars: Array(5).fill('gray.500') };

  const formattedValue = `1 in ${chance.toLocaleString('en-US', {
    maximumFractionDigits: 0,
  })}`;

  const range = dailyChanceRanges.find(r => chance <= r.max) || dailyChanceRanges[dailyChanceRanges.length - 1];
  const activeBars = range.bars;
  const activeColor = range.color;

  const bars = Array(5)
    .fill('gray.500')
    .map((_, index) => (index < activeBars ? activeColor : 'gray.500'));

  return {
    text: formattedValue,
    color: textColor,
    bars,
  };
};

export const useDailyChanceVisualizations = (data, networkhashps) => {
  // Calculate all daily chances first
  const dailyChances = data.map(element => {
    if (!element?.hashrate5m || !networkhashps) return null;
    const hashrateValue = convertHashrateStringToValue(element.hashrate5m, 'GH/s');
    return calculateDailyChance(hashrateValue, networkhashps);
  });

  // Create individual hooks for each daily chance
  const visualization0 = useDailyChanceVisualization(dailyChances[0] || 0);
  const visualization1 = useDailyChanceVisualization(dailyChances[1] || 0);
  const visualization2 = useDailyChanceVisualization(dailyChances[2] || 0);
  const visualization3 = useDailyChanceVisualization(dailyChances[3] || 0);
  const visualization4 = useDailyChanceVisualization(dailyChances[4] || 0);
  const visualization5 = useDailyChanceVisualization(dailyChances[5] || 0);
  const visualization6 = useDailyChanceVisualization(dailyChances[6] || 0);
  const visualization7 = useDailyChanceVisualization(dailyChances[7] || 0);
  const visualization8 = useDailyChanceVisualization(dailyChances[8] || 0);
  const visualization9 = useDailyChanceVisualization(dailyChances[9] || 0);

  // Combine all visualizations, replacing null values with the default visualization
  const visualizations = [
    dailyChances[0] ? visualization0 : null,
    dailyChances[1] ? visualization1 : null,
    dailyChances[2] ? visualization2 : null,
    dailyChances[3] ? visualization3 : null,
    dailyChances[4] ? visualization4 : null,
    dailyChances[5] ? visualization5 : null,
    dailyChances[6] ? visualization6 : null,
    dailyChances[7] ? visualization7 : null,
    dailyChances[8] ? visualization8 : null,
    dailyChances[9] ? visualization9 : null,
  ];

  return visualizations;
};

// A font size that makes `chars` characters fit the width of the container they
// are drawn in, expressed in container query units so it re-fits at every card
// width rather than at a handful of breakpoints.
//
// A table of sizes per breakpoint cannot do this job: the same card is a
// quarter of a 1500px page and a quarter of a 1000px one, and a thirteen-digit
// best share fits the first and not the second. What it must never do is the
// two things that brought this about — clip the digits with an ellipsis, or
// wrap the number onto a second line.
// `scale` keeps a second line of text subordinate to the first: a fixed size
// for it inverts the hierarchy as soon as the main figure has to shrink.
export const fitTextSize = (
  chars,
  { max = '5rem', min = '1.1rem', scale = 1 } = {}
) => {
  const count = Math.max(Number(chars) || 0, 1);
  // 0.62em is about the advance of a digit in the UI face; the extra tenth
  // leaves the card its side padding.
  const cqi = (100 / (count * 0.62 * 1.12)) * scale;
  return `clamp(${min}, ${cqi.toFixed(1)}cqi, ${max})`;
};

// A pair of byte counts shown as "free of total", both in the unit the larger
// of the two would choose.
//
// `bytesToSize` picks its magnitude per call, so formatting the two separately
// gives "500/4 TB" for 500 GB free on a 4 TB drive — which reads as 500 TB of
// 4. Sizing both by the total keeps the comparison true, at the cost of "0.5"
// where the drive is nearly full, which is the honest way round.
export const bytesPairToSize = (part, total, decimals = 1) => {
  // Number(null) is 0, and a missing free-space reading rendered as "0" says
  // the drive is full — the opposite of "we do not know".
  if (part == null || total == null) return null;

  const a = Number(part);
  const b = Number(total);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= 0) return null;

  const k = 1024;
  const units = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const magnitude = (value) =>
    value <= 0
      ? 0
      : Math.min(Math.floor(Math.log(value) / Math.log(k)), units.length - 1);
  const scaled = (value, i) => {
    const n = value / Math.pow(k, i);
    // Whole numbers stay whole; only a part that would vanish keeps a decimal.
    return String(parseFloat(n.toFixed(n < 10 ? decimals : 0)));
  };

  const big = magnitude(b);
  const totalText = `${scaled(b, big)} ${units[big]}`;
  const shared = scaled(a, big);

  // Three gigabytes left on a four-terabyte drive rounds to "0" in the total's
  // unit — a nearly full disk rendered exactly like a reading we do not have,
  // at the moment the number matters most. When the shared unit erases the
  // part, each figure gets its own: "3 GB / 4 TB" is longer than "373/932 GB"
  // and still unambiguous, which is all the shared unit was ever for.
  if (a > 0 && parseFloat(shared) === 0) {
    const small = magnitude(a);
    return {
      part: `${scaled(a, small)} ${units[small]}`,
      total: totalText,
      unit: null,
    };
  }

  return { part: shared, total: totalText, unit: null };
};
