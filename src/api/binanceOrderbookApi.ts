// Binance Orderbook API integration for BTCUSDT
export async function fetchBinanceOrderbook(symbol = 'BTCUSDT', limit = 20) {
  const url = `https://api.binance.com/api/v3/depth?symbol=${symbol}&limit=${limit}`;
  try {
    const response = await fetch(url);
    const json = await response.json();
    // Format bids/asks for display with extra spacing fields for UI
    // Sort bids descending, asks ascending
    const sortedBids = [...json.bids].sort((a: [string, string], b: [string, string]) => Number(b[0]) - Number(a[0]));
    const sortedAsks = [...json.asks].sort((a: [string, string], b: [string, string]) => Number(a[0]) - Number(b[0]));
    return {
      bids: (sortedBids as [string, string][]).map(([price, qty]: [string, string], idx: number) => ({
        price: Number(price),
        qty: Number(qty),
        rowStyle: {
          padding: '12px 24px',
          margin: '8px 0',
          fontSize: '1.15rem',
          fontWeight: 700,
          background: idx % 2 === 0 ? '#23243a' : '#181a20',
          borderRadius: '10px',
        }
      })),
      asks: (sortedAsks as [string, string][]).map(([price, qty]: [string, string], idx: number) => ({
        price: Number(price),
        qty: Number(qty),
        rowStyle: {
          padding: '12px 24px',
          margin: '8px 0',
          fontSize: '1.15rem',
          fontWeight: 700,
          background: idx % 2 === 0 ? '#23243a' : '#181a20',
          borderRadius: '10px',
        }
      })),
      lastUpdateId: json.lastUpdateId,
    };
  } catch (err) {
    console.error('[Binance API] Error:', err);
    return { bids: [], asks: [], lastUpdateId: null };
  }
}
