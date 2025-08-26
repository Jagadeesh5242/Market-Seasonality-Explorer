import { useEffect, useState } from 'react';
import { fetchBinanceOrderbook } from '../api/binanceOrderbookApi';
import { Box, Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';

type OrderbookEntry = { price: number; qty: number };
type OrderbookData = { bids: OrderbookEntry[]; asks: OrderbookEntry[]; lastUpdateId: number | null };
export default function OrderbookPanel({ symbol = 'BTCUSDT', limit = 20 }) {
  const [orderbook, setOrderbook] = useState<OrderbookData>({ bids: [], asks: [], lastUpdateId: null });
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setLoading(true);
    fetchBinanceOrderbook(symbol, limit).then((data) => {
      setOrderbook(data);
      setLoading(false);
    });
  }, [symbol, limit]);

  return (
    <Paper elevation={6} sx={{ p: 3, borderRadius: 10, bgcolor: 'rgba(24,26,32,0.85)', boxShadow: '0 2px 16px #43ea7f33', color: '#fff', minWidth: 320 }}>
      <Typography variant="h6" fontWeight={700} color="#43ea7f" mb={2}>Binance Orderbook ({symbol})</Typography>
      {loading ? <Typography>Loading...</Typography> : (
        <Box display="flex" gap={4}>
          <Box>
            <Typography variant="subtitle2" color="#43ea7f" mb={1}>Bids</Typography>
            <Table size="small" aria-label="Bids orderbook" role="table">
              <TableHead>
                <TableRow role="row">
                  <TableCell role="columnheader">Price</TableCell>
                  <TableCell role="columnheader">Qty</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orderbook.bids.map((bid, i) => (
                  <TableRow key={i} role="row">
                    <TableCell sx={{ color: '#43ea7f', fontWeight: 700 }} role="cell">{bid.price}</TableCell>
                    <TableCell role="cell">{bid.qty}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
          <Box>
            <Typography variant="subtitle2" color="#ff6a88" mb={1}>Asks</Typography>
            <Table size="small" aria-label="Asks orderbook" role="table">
              <TableHead>
                <TableRow role="row">
                  <TableCell role="columnheader">Price</TableCell>
                  <TableCell role="columnheader">Qty</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orderbook.asks.map((ask, i) => (
                  <TableRow key={i} role="row">
                    <TableCell sx={{ color: '#ff6a88', fontWeight: 700 }} role="cell">{ask.price}</TableCell>
                    <TableCell role="cell">{ask.qty}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Box>
      )}
    </Paper>
  );
}
