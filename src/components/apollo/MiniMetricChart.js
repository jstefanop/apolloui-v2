import React, { useMemo } from 'react';
import { FormattedMessage } from 'react-intl';
import moment from '../../lib/moment';
import { Box, Flex, Text, Icon, useColorModeValue, Skeleton } from '@chakra-ui/react';
import AreaChart from '../charts/AreaChart';

/**
 * MiniMetricChart — standalone area chart card for the 2×2 miner metrics grid.
 *
 * @param {string}        title      — Card title (top-left, large)
 * @param {string|number} valueNum   — Numeric part of live value (top-right, accent color)
 * @param {string}        valueUnit  — Unit part of live value (top-right, muted color)
 * @param {string[]}      labels     — ISO date strings for each data point
 * @param {number[]}      data       — Y-axis values
 * @param {string}        colorFrom  — Gradient / stroke start color (hex)
 * @param {string}        colorTo    — Gradient end color (hex)
 * @param {string}        tooltipUnit      — Unit shown inside tooltip (fallback formatter)
 * @param {function}      tooltipFormatter — Optional custom y-value formatter for tooltip
 * @param {string}        interval   — 'tenmin'|'hour'|'day'
 * @param {React.ElementType} icon — Chakra-compatible icon component (e.g. MinerIcon)
 * @param {boolean}       loading    — Show skeleton while data loads
 */
const MiniMetricChart = React.memo(({
  title,
  valueNum,
  valueUnit = '',
  labels = [],
  data = [],
  colorFrom = '#5E71D7',
  colorTo = '#364285',
  tooltipUnit = '',
  tooltipFormatter,
  icon,
  interval = 'hour',
  loading = false,
  error = null,
  // Optional second series rendered on the same card. When provided, the
  // header shows both values stacked and the chart uses a dual y-axis
  // (independent scale + axis on the right for the secondary series).
  secondary = null,
}) => {
  const cardBg     = useColorModeValue('white', 'navy.800');
  // The panel shadow the rest of the app uses. Chakra's own `md` is a tight
  // black one: along a straight edge it hides under the card, but the rounded
  // corners cut the card away and expose it, which is why these two cards had a
  // grey crescent at each bottom corner and no other panel did.
  const cardShadow = useColorModeValue(
    '0px 17px 40px 0px rgba(112, 144, 176, 0.1)',
    'none'
  );
  const gridColor  = useColorModeValue('#EDF2F7', '#2D3748');
  const unitColor  = useColorModeValue('#A0AEC0', '#718096');
  const titleColor = useColorModeValue('#1A202C', '#FFFFFF');
  const timeColor  = useColorModeValue('#A0AEC0', '#4A5568');

  const tooltipDateFmt = interval === 'day' ? 'DD MMM YYYY' : 'HH:mm';

  // First / last time label for the bottom strip
  const startLabel = useMemo(() => {
    if (!labels.length) return '';
    return moment(labels[0]).format(interval === 'day' ? 'DD MMM' : 'HH:mm');
  }, [labels, interval]);

  // What the chart needs, rather than a chart library's configuration: one
  // entry per series, with the formatter each tooltip line uses.
  const chartSeries = useMemo(() => {
    const fmt = (formatter, unit) => (v) =>
      v != null
        ? formatter
          ? formatter(v)
          : `${Number(v).toFixed(1)} ${unit || ''}`.trim()
        : 'N/A';

    const base = [{
      id: `${title}-1`.replace(/[^a-zA-Z0-9-]/g, ''),
      name: secondary ? title : '',
      data,
      colorFrom,
      colorTo,
      format: fmt(tooltipFormatter, tooltipUnit),
    }];

    if (secondary) {
      base.push({
        id: `${title}-2`.replace(/[^a-zA-Z0-9-]/g, ''),
        name: secondary.title,
        data: secondary.data,
        colorFrom: secondary.colorFrom,
        colorTo: secondary.colorTo,
        format: fmt(secondary.tooltipFormatter, secondary.tooltipUnit),
      });
    }
    return base;
  }, [title, data, colorFrom, colorTo, tooltipFormatter, tooltipUnit, secondary]);

  // Two series with different units each keep their own scale — sharing one
  // would flatten whichever is smaller.
  const dualScale =
    !!secondary && (secondary.tooltipUnit || '') !== (tooltipUnit || '');

  return (
    <Box
      bg={cardBg}
      borderRadius="20px"
      boxShadow={cardShadow}
      overflow="hidden"
      width="100%"
    >
      {/* Header: title + value(s) */}
      <Flex px={5} pt={5} pb={2} justify="space-between" align="flex-start" gap={3}>
        <Flex align="center" gap={2} minW={0}>
          {icon && (
            <Box color="white" flexShrink={0} sx={{ '& svg path': { fill: 'white' } }}>
              <Icon as={icon} w="18px" h="18px" />
            </Box>
          )}
          <Text fontSize="md" fontWeight="700" color={titleColor} lineHeight="1.2" noOfLines={1}>
            {title}
            {secondary && (
              <Text as="span" color={unitColor} fontWeight="600">
                {' / '}
                {secondary.title}
              </Text>
            )}
          </Text>
        </Flex>
        <Flex direction={secondary ? 'column' : 'row'} align={secondary ? 'flex-end' : 'baseline'} gap={secondary ? 0 : 1} flexShrink={0}>
          <Flex align="baseline" gap={1}>
            <Text fontSize={secondary ? 'xl' : '2xl'} fontWeight="800" color={colorFrom} lineHeight="1.1">
              {loading ? '—' : (valueNum ?? '—')}
            </Text>
            {valueUnit && (
              <Text fontSize="xs" fontWeight="500" color={unitColor} lineHeight="1">
                {valueUnit}
              </Text>
            )}
          </Flex>
          {secondary && (
            <Flex align="baseline" gap={1}>
              <Text fontSize="xl" fontWeight="800" color={secondary.colorFrom} lineHeight="1.1">
                {loading ? '—' : (secondary.valueNum ?? '—')}
              </Text>
              {secondary.valueUnit && (
                <Text fontSize="xs" fontWeight="500" color={unitColor} lineHeight="1">
                  {secondary.valueUnit}
                </Text>
              )}
            </Flex>
          )}
        </Flex>
      </Flex>

      {/* Chart area */}
      {/* A skeleton says "wait", and it must not be shown to someone who has
          nothing to wait for: with the stats unavailable the data never arrives,
          and a card pulsing forever reads as a hung page. */}
      {loading ? (
        <Skeleton height="120px" mx={3} mb={3} borderRadius="lg" />
      ) : !data.length ? (
        <Flex height="120px" mx={3} mb={3} align="center" justify="center">
          <Text fontSize="sm" color={unitColor}>
            {/* An empty history and a failed request look identical from here —
                one is normal on a fresh device, the other is a fault. */}
            {error ? (
              <FormattedMessage
                id="overview.metrics.load_error"
                defaultMessage="Couldn't load history"
              />
            ) : (
              <FormattedMessage id="overview.metrics.no_data" defaultMessage="No data yet" />
            )}
          </Text>
        </Flex>
      ) : (
        // The chart closes the card: it runs to the bottom edge and into the
        // rounded corners, which `overflow: hidden` on the card clips for it.
        // Anything below it — padding, a row of labels on white — reads as the
        // panel being cut short rather than finished, so the time range is laid
        // over the fill instead.
        <Box position="relative" mx={-1}>
          <AreaChart
            series={chartSeries}
            labels={labels}
            height={148}
            gridColor={gridColor}
            dualScale={dualScale}
            formatDate={(v) => (v ? moment(v).format(tooltipDateFmt) : '')}
          />

          <Flex
            position="absolute"
            bottom="6px"
            left="0"
            right="0"
            px={5}
            justify="space-between"
            pointerEvents="none"
          >
            <Text fontSize="xs" color={timeColor}>{startLabel}</Text>
            <Text fontSize="xs" color={timeColor}><FormattedMessage id="common.now" /></Text>
          </Flex>
        </Box>
      )}
    </Box>
  );
});

MiniMetricChart.displayName = 'MiniMetricChart';

export default MiniMetricChart;
