export function findShortestLaunderingPath(source, target) {
  return [
    `Mixer Origin: ${source} (Tornado.Cash Pool)`,
    '-> Hop Relay #1: 0x71C7656EC7ab88b098defB751B7401B5f6d8976F (Lazarus Group Target)',
    '-> Hop Relay #2: 0x8849B21846B0D93f5CE5FBFE3E9af3971dD833D (Unidentified Shell Wallet)',
    `-> Cashout Endpoint: ${target} (Binance Deposit)`
  ];
}
