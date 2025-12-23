import React, { useState, useMemo } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine
} from 'recharts';
import { BarChart3, TrendingUp, TrendingDown, Activity, Zap, Clock } from 'lucide-react';

const ChartsSection = ({ data, isLoading }) => {
  const [timeFilter, setTimeFilter] = useState('24h');
  const [sortBy, setSortBy] = useState('change'); // 'change', 'volume', 'marketCap'

  // Comprehensive performance data with more details
  const performanceData = useMemo(() => {
    if (!data || data.length === 0) return [];
    
    const stablecoins = ['usdt', 'usdc', 'busd', 'dai', 'tusd', 'frax', 'usdp'];
    
    const getChangeValue = (coin) => {
      switch(timeFilter) {
        case '1h': return coin.price_change_percentage_1h_in_currency || 0;
        case '7d': return coin.price_change_percentage_7d_in_currency || 0;
        default: return coin.price_change_percentage_24h || 0;
      }
    };
    
    let filtered = data
      .filter(coin => !stablecoins.includes(coin.symbol.toLowerCase()))
      .map(coin => {
        const change = getChangeValue(coin);
        const vol24h = coin.total_volume || 0;
        const marketCap = coin.market_cap || 0;
        const volToMcap = marketCap > 0 ? (vol24h / marketCap * 100) : 0;
        
        return {
          id: coin.id,
          symbol: coin.symbol.toUpperCase(),
          name: coin.name,
          image: coin.image,
          price: coin.current_price,
          change: change,
          volume: vol24h,
          marketCap: marketCap,
          volToMcap: volToMcap,
          ath: coin.ath,
          athChange: coin.ath_change_percentage || 0,
          high24h: coin.high_24h,
          low24h: coin.low_24h,
          priceRange: coin.high_24h && coin.low_24h 
            ? ((coin.current_price - coin.low_24h) / (coin.high_24h - coin.low_24h) * 100)
            : 50,
          sparkline: coin.sparkline_in_7d?.price || []
        };
      });
    
    // Sort based on selection
    switch(sortBy) {
      case 'volume':
        filtered.sort((a, b) => b.volume - a.volume);
        break;
      case 'marketCap':
        filtered.sort((a, b) => b.marketCap - a.marketCap);
        break;
      default:
        filtered.sort((a, b) => Math.abs(b.change) - Math.abs(a.change));
    }
    
    return filtered.slice(0, 30);
  }, [data, timeFilter, sortBy]);

  // Market summary stats
  const marketStats = useMemo(() => {
    if (!performanceData.length) return null;
    
    const gainers = performanceData.filter(c => c.change > 0);
    const losers = performanceData.filter(c => c.change < 0);
    const avgChange = performanceData.reduce((sum, c) => sum + c.change, 0) / performanceData.length;
    const totalVolume = performanceData.reduce((sum, c) => sum + c.volume, 0);
    const highestGainer = gainers.length > 0 ? gainers.reduce((a, b) => a.change > b.change ? a : b) : null;
    const highestLoser = losers.length > 0 ? losers.reduce((a, b) => a.change < b.change ? a : b) : null;
    
    return {
      gainersCount: gainers.length,
      losersCount: losers.length,
      avgChange: avgChange.toFixed(2),
      totalVolume,
      highestGainer,
      highestLoser
    };
  }, [performanceData]);

  // BTC & ETH detailed comparison
  const btcEthData = useMemo(() => {
    if (!data || data.length === 0) return [];
    
    const btc = data.find(c => c.symbol.toLowerCase() === 'btc');
    const eth = data.find(c => c.symbol.toLowerCase() === 'eth');
    
    if (!btc?.sparkline_in_7d?.price || !eth?.sparkline_in_7d?.price) return [];
    
    const btcPrices = btc.sparkline_in_7d.price;
    const ethPrices = eth.sparkline_in_7d.price;
    const btcStart = btcPrices[0];
    const ethStart = ethPrices[0];
    
    return btcPrices
      .filter((_, i) => i % 6 === 0)
      .map((price, index) => {
        const actualIndex = index * 6;
        const hoursAgo = Math.round((btcPrices.length - actualIndex) / 24 * 7);
        return {
          time: index,
          label: hoursAgo > 24 ? `${Math.round(hoursAgo/24)}j` : `${hoursAgo}h`,
          btc: ((price - btcStart) / btcStart * 100),
          eth: ethPrices[actualIndex] ? ((ethPrices[actualIndex] - ethStart) / ethStart * 100) : 0,
          btcPrice: price,
          ethPrice: ethPrices[actualIndex]
        };
      });
  }, [data]);

  const formatPrice = (price) => {
    if (price >= 1000) return `$${(price/1000).toFixed(1)}k`;
    if (price >= 1) return `$${price.toFixed(2)}`;
    return `$${price.toFixed(6)}`;
  };

  const formatVolume = (vol) => {
    if (vol >= 1e9) return `$${(vol/1e9).toFixed(1)}B`;
    if (vol >= 1e6) return `$${(vol/1e6).toFixed(0)}M`;
    return `$${(vol/1e3).toFixed(0)}K`;
  };

  const PerformanceTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div style={{
          background: '#16161f',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 8,
          padding: '12px 16px',
          minWidth: 220,
          fontFamily: "'Space Grotesk', sans-serif"
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <img src={d.image} alt={d.symbol} style={{ width: 20, height: 20, borderRadius: '50%' }} />
            <span style={{ fontWeight: 600, color: '#e4e4e7' }}>{d.name}</span>
            <span style={{ color: '#71717a', fontSize: '0.8rem' }}>{d.symbol}</span>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px', fontSize: '0.8rem' }}>
            <div>
              <div style={{ color: '#71717a' }}>Prix</div>
              <div style={{ color: '#e4e4e7', fontWeight: 500, fontFamily: "'JetBrains Mono', monospace" }}>{formatPrice(d.price)}</div>
            </div>
            <div>
              <div style={{ color: '#71717a' }}>Variation</div>
              <div style={{ color: d.change >= 0 ? '#22c55e' : '#ef4444', fontWeight: 600, fontFamily: "'JetBrains Mono', monospace" }}>
                {d.change >= 0 ? '+' : ''}{d.change.toFixed(2)}%
              </div>
            </div>
            <div>
              <div style={{ color: '#71717a' }}>Volume 24h</div>
              <div style={{ color: '#e4e4e7', fontFamily: "'JetBrains Mono', monospace" }}>{formatVolume(d.volume)}</div>
            </div>
            <div>
              <div style={{ color: '#71717a' }}>Vol/MCap</div>
              <div style={{ color: '#e4e4e7', fontFamily: "'JetBrains Mono', monospace" }}>{d.volToMcap.toFixed(2)}%</div>
            </div>
            <div>
              <div style={{ color: '#71717a' }}>Distance ATH</div>
              <div style={{ color: '#ef4444', fontFamily: "'JetBrains Mono', monospace" }}>{d.athChange.toFixed(1)}%</div>
            </div>
            <div>
              <div style={{ color: '#71717a' }}>Range 24h</div>
              <div style={{ 
                width: '100%', 
                height: 4, 
                background: '#1c1c27',
                borderRadius: 2,
                marginTop: 4,
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  height: '100%',
                  width: `${d.priceRange}%`,
                  background: d.change >= 0 ? '#22c55e' : '#ef4444',
                  borderRadius: 2
                }} />
              </div>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  const EvolutionTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div style={{
          background: '#16161f',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 8,
          padding: '12px 16px'
        }}>
          <div style={{ fontSize: '0.75rem', color: '#71717a', marginBottom: 8 }}>
            Il y a {d.label}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
              <span style={{ color: '#f59e0b', fontWeight: 500 }}>BTC</span>
              <span style={{ color: '#e4e4e7' }}>${d.btcPrice?.toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
              <span style={{ color: d.btc >= 0 ? '#22c55e' : '#ef4444', fontWeight: 600 }}>
                {d.btc >= 0 ? '+' : ''}{d.btc.toFixed(2)}%
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
              <span style={{ color: '#3b82f6', fontWeight: 500 }}>ETH</span>
              <span style={{ color: '#e4e4e7' }}>${d.ethPrice?.toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
              <span style={{ color: d.eth >= 0 ? '#22c55e' : '#ef4444', fontWeight: 600 }}>
                {d.eth >= 0 ? '+' : ''}{d.eth.toFixed(2)}%
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  if (isLoading) {
    return (
      <div className="charts-section">
        <div className="chart-card">
          <div className="chart-header">
            <div className="skeleton" style={{ width: 200, height: 24 }} />
          </div>
          <div className="chart-content">
            <div className="skeleton" style={{ width: '100%', height: '100%' }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="charts-section">
      {/* Market Overview Stats */}
      {marketStats && (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: 12,
          marginBottom: 8
        }}>
          <div style={{ 
            background: '#16161f', 
            border: '1px solid rgba(255,255,255,0.06)', 
            borderRadius: 10, 
            padding: 16 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <TrendingUp size={16} color="#22c55e" />
              <span style={{ color: '#71717a', fontSize: '0.75rem', textTransform: 'uppercase' }}>Gainers</span>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#22c55e', fontFamily: "'JetBrains Mono', monospace" }}>{marketStats.gainersCount}</div>
            {marketStats.highestGainer && (
              <div style={{ fontSize: '0.75rem', color: '#a1a1aa', marginTop: 4 }}>
                Top: {marketStats.highestGainer.symbol} (+{marketStats.highestGainer.change.toFixed(1)}%)
              </div>
            )}
          </div>
          
          <div style={{ 
            background: '#16161f', 
            border: '1px solid rgba(255,255,255,0.06)', 
            borderRadius: 10, 
            padding: 16 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <TrendingDown size={16} color="#ef4444" />
              <span style={{ color: '#71717a', fontSize: '0.75rem', textTransform: 'uppercase' }}>Losers</span>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ef4444', fontFamily: "'JetBrains Mono', monospace" }}>{marketStats.losersCount}</div>
            {marketStats.highestLoser && (
              <div style={{ fontSize: '0.75rem', color: '#a1a1aa', marginTop: 4 }}>
                Top: {marketStats.highestLoser.symbol} ({marketStats.highestLoser.change.toFixed(1)}%)
              </div>
            )}
          </div>
          
          <div style={{ 
            background: '#16161f', 
            border: '1px solid rgba(255,255,255,0.06)', 
            borderRadius: 10, 
            padding: 16 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Activity size={16} color="#3b82f6" />
              <span style={{ color: '#71717a', fontSize: '0.75rem', textTransform: 'uppercase' }}>Moy. Variation</span>
            </div>
            <div style={{ 
              fontSize: '1.5rem', 
              fontWeight: 700, 
              color: parseFloat(marketStats.avgChange) >= 0 ? '#22c55e' : '#ef4444',
              fontFamily: "'JetBrains Mono', monospace"
            }}>
              {parseFloat(marketStats.avgChange) >= 0 ? '+' : ''}{marketStats.avgChange}%
            </div>
          </div>
          
          <div style={{ 
            background: '#16161f', 
            border: '1px solid rgba(255,255,255,0.06)', 
            borderRadius: 10, 
            padding: 16 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Zap size={16} color="#f59e0b" />
              <span style={{ color: '#71717a', fontSize: '0.75rem', textTransform: 'uppercase' }}>Volume Total</span>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#e4e4e7', fontFamily: "'JetBrains Mono', monospace" }}>
              {formatVolume(marketStats.totalVolume)}
            </div>
          </div>
        </div>
      )}

      {/* Performance Bar Chart */}
      <div className="chart-card">
        <div className="chart-header">
          <h3>
            <BarChart3 size={18} className="icon" />
            Performance du Marché
          </h3>
          <div className="chart-controls">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                background: '#111118',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 6,
                padding: '5px 10px',
                color: '#a1a1aa',
                fontSize: '0.75rem',
                cursor: 'pointer'
              }}
            >
              <option value="change">Par Variation</option>
              <option value="volume">Par Volume</option>
              <option value="marketCap">Par Market Cap</option>
            </select>
            <div className="time-filters">
              {['1h', '24h', '7d'].map(filter => (
                <button
                  key={filter}
                  className={timeFilter === filter ? 'active' : ''}
                  onClick={() => setTimeFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <div className="chart-content" style={{ height: 450 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={performanceData}
              layout="vertical"
              margin={{ top: 10, right: 30, left: 80, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis
                type="number"
                domain={['dataMin - 2', 'dataMax + 2']}
                tickFormatter={(v) => `${v.toFixed(0)}%`}
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
              />
              <YAxis
                type="category"
                dataKey="symbol"
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                width={70}
                tick={({ x, y, payload }) => {
                  const coin = performanceData.find(c => c.symbol === payload.value);
                  return (
                    <g transform={`translate(${x},${y})`}>
                      {coin && (
                        <image
                          x={-60}
                          y={-10}
                          width={20}
                          height={20}
                          href={coin.image}
                          style={{ borderRadius: '50%' }}
                        />
                      )}
                      <text x={-30} y={4} fill="#a1a1aa" fontSize={11} textAnchor="start">
                        {payload.value}
                      </text>
                    </g>
                  );
                }}
              />
              <Tooltip content={<PerformanceTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
              <ReferenceLine x={0} stroke="rgba(255,255,255,0.2)" strokeDasharray="3 3" />
              <Bar dataKey="change" radius={[0, 4, 4, 0]} maxBarSize={16}>
                {performanceData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.change >= 0 ? '#22c55e' : '#ef4444'}
                    fillOpacity={0.8}
                  />
                ))}
              </Bar>
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* BTC vs ETH Evolution */}
      <div className="chart-card">
        <div className="chart-header">
          <h3>
            <Clock size={18} className="icon" />
            Évolution BTC vs ETH (7 jours)
          </h3>
          <div style={{ display: 'flex', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: '#f59e0b' }}></span>
              <span style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>Bitcoin</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: '#3b82f6' }}></span>
              <span style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>Ethereum</span>
            </div>
          </div>
        </div>
        
        <div className="chart-content" style={{ height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={btcEthData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="btcGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="ethGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis 
                dataKey="label" 
                stroke="#71717a"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis 
                stroke="#71717a"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v.toFixed(0)}%`}
                width={40}
              />
              <Tooltip content={<EvolutionTooltip />} />
              <ReferenceLine y={0} stroke="rgba(255,255,255,0.1)" />
              <Area
                type="monotone"
                dataKey="btc"
                stroke="#f59e0b"
                strokeWidth={2}
                fill="url(#btcGrad)"
              />
              <Area
                type="monotone"
                dataKey="eth"
                stroke="#3b82f6"
                strokeWidth={2}
                fill="url(#ethGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
};

export default ChartsSection;
