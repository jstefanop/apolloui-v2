import { gql } from '@apollo/client';
import { ERROR_FRAGMENT } from './fragments/error';

export const NODE_STATS_QUERY = gql`
  ${ERROR_FRAGMENT}
  query NODE_STATS {
    Node {
      stats {
        result {
          stats {
            timestamp
            blockchainInfo {
              chain
              blocks
              blockTime
              headers
              sizeOnDisk
              verificationprogress
            }
            connectionCount
            miningInfo {
              difficulty
              networkhashps
            }
            peerInfo {
              addr
              subver
            }
            networkInfo {
              version
              subversion
              localaddresses {
                address
                port
                score
              }
              connections_in
              connections_out
            }
            error {
              code
              message
            }
          }
        }
        error {
          ...ErrorFragment
        }
      }
    }
  }
`;

// Mutations, not queries: Apollo re-executes queries on a re-render, and a
// phantom re-fire stops or starts bitcoind with no click (same hazard the
// format move below fixed).
export const NODE_STOP_MUTATION = gql`
  ${ERROR_FRAGMENT}
  mutation NODE_STOP {
    Node {
      stop {
        error {
          ...ErrorFragment
        }
      }
    }
  }
`;

export const NODE_RESTART_MUTATION = gql`
  ${ERROR_FRAGMENT}
  mutation NODE_RESTART {
    Node {
      restart {
        error {
          ...ErrorFragment
        }
      }
    }
  }
`;

export const NODE_START_MUTATION = gql`
  ${ERROR_FRAGMENT}
  mutation NODE_START {
    Node {
      start {
        error {
          ...ErrorFragment
        }
      }
    }
  }
`;

export const NODE_CONF_QUERY = gql`
  ${ERROR_FRAGMENT}
  query NODE_CONF {
    Node {
      conf {
        result {
          bitcoinConf
        }
        error {
          ...ErrorFragment
        }
      }
    }
  }
`;

// A mutation, not a query: Apollo re-executes queries, which fired the disk-wipe
// twice on a re-render. Mutations are not re-executed.
export const NODE_FORMAT_MUTATION = gql`
  ${ERROR_FRAGMENT}
  mutation NODE_FORMAT {
    Node {
      format {
        error {
          ...ErrorFragment
        }
      }
    }
  }
`;

export const NODE_FORMAT_PROGRESS_QUERY = gql`
  ${ERROR_FRAGMENT}
  query NODE_FORMAT_PROGRESS {
    Node {
      formatProgress {
        result {
          value
        }
        error {
          ...ErrorFragment
        }
      }
    }
  }
`;

export const NODE_RECENT_BLOCKS_QUERY = gql`
  ${ERROR_FRAGMENT}
  query NODE_RECENT_BLOCKS($count: Int) {
    Node {
      recentBlocks(count: $count) {
        result {
          blocks {
            id
            height
            timestamp
            tx_count
            size
            weight
            difficulty
            extras {
              reward
              totalFees
              pool {
                name
                slug
              }
              coinbaseAddress
            }
            error
          }
          error
        }
        error {
          ...ErrorFragment
        }
      }
    }
  }
`;

export const initialState = {
  Node: {
    stats: {
      result: {
        stats: {
          timestamp: null,
          blockchainInfo: {
            chain: null,
            blocks: null,
            blockTime: null,
            headers: null,
            sizeOnDisk: null,
            verificationprogress: null,
          },
          connectionCount: null,
          miningInfo: {
            difficulty: null,
            networkhashps: null,
          },
          peerInfo: [],
          networkInfo: {
            version: null,
            subversion: null,
            localaddresses: [],
            connections_in: null,
            connections_out: null,
          },
          error: null,
        },
      },
    },
  },
};
