import { minerSelector } from './miner';

const board = ({ version, temperature, chipSpeed, rpm }) => ({
  uuid: version,
  version,
  date: new Date().toISOString(),
  comport: null,
  master: {
    boardsI: 10,
    boardsW: 100,
    wattPerGHs: 0.1,
    upTime: 100,
    intervals: {
      int_3600: { chipSpeed, bySol: 1000, byPool: 1000 },
      int_30: { bySol: 1000 },
    },
  },
  slots: { int_0: { temperature, errorRate: 1, chips: [] } },
  pool: {
    diff: 1,
    userName: 'u',
    host: 'h',
    port: 3333,
    intervals: { int_0: { sharesRejected: 0, sharesAccepted: 1, sharesSent: 1 } },
  },
  fans: { int_0: { rpm: [rpm] } },
});

const statsFor = (boards) =>
  minerSelector({
    miner: {
      loading: false,
      received: true,
      error: null,
      data: {
        Miner: {
          online: { error: null, result: { online: { status: true } } },
          stats: { error: null, result: { stats: boards } },
        },
      },
    },
  }).data.stats;

const apolloIii = board({ version: 'v3', temperature: 60, chipSpeed: 48, rpm: 1400 });
const usbA = board({ version: 'v2', temperature: 40, chipSpeed: 200, rpm: 4000 });
const usbB = board({ version: 'v1', temperature: 50, chipSpeed: 180, rpm: 3000 });

describe('minerSelector board averages', () => {
  it('Apollo III with USB boards: the averages are the internal miner alone', () => {
    const stats = statsFor([apolloIii, usbA]);

    expect(stats.avgBoardTemp).toBe(60);
    expect(stats.avgChipSpeed).toBe(48);
    expect(stats.avgFanSpeed).toBe(1400);
    // Totals still add up every board.
    expect(stats.minerPower).toBe(200);
    expect(stats.activeBoards).toBe(2);
  });

  it('USB boards only: the averages cover every board', () => {
    const stats = statsFor([usbA, usbB]);

    expect(stats.avgBoardTemp).toBe(45);
    expect(stats.avgChipSpeed).toBe(190);
    expect(stats.avgFanSpeed).toBe(3500);
  });
});
