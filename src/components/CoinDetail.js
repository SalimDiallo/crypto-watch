import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { 
  ArrowLeft, 
  TrendingUp, 
  TrendingDown, 
  Globe, 
  FileText, 
  ExternalLink,
  DollarSign,
  BarChart3,
  Activity,
  Target,
  Calendar
} from 'lucide-react';

const CoinDetail = ({ coinId, onBack }) => {
  const [coinData, setCoinData] = useState(null);
  const [priceHistory, setPriceHistory] = useState([]);
  const [volumeHistory, setVolumeHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7');
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCoinData = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const [detailRes, chartRes] = await Promise.all([
          axios.get(`https://api.coingecko.com/api/v3/coins/${coinId}?localization=false&tickers=false&community_data=false&developer_data=false`),
          axios.get(`https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=usd&days=${timeRange}`)
        ]);
        
        setCoinData(detailRes.data);
        
        // Process price history
        const prices = chartRes.data.prices.map(([timestamp, price]) => ({
          time: new Date(timestamp),
          price: price
        }));
        
        // Sample data for better performance
        const sampleRate = timeRange === '1' ? 1 : timeRange === '7' ? 4 : timeRange === '30' ? 12 : 24;
        const sampledPrices = prices.filter((_, i) => i % sampleRate === 0);
        setPriceHistory(sampledPrices);
        
        // Process volume history
        const volumes = chartRes.data.total_volumes.map(([timestamp, volume]) => ({
          time: new Date(timestamp),
          volume: volume
        })).filter((_, i) => i % sampleRate === 0);
        setVolumeHistory(volumes);
        
        setIsLoading(false);
      } catch (err) {
        console.error('Error fetching coin data:', err);
        setError('Impossible de charger les données. Veuillez réessayer.');
        setIsLoading(false);
      }
    };

    fetchCoinData();
  }, [coinId, timeRange]);

  const formatPrice = (price) => {
    if (!price) return '-';
    if (price >= 1000) return `$${price.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
    if (price >= 1) return `$${price.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
    if (price >= 0.01) return `$${price.toFixed(4)}`;
    return `$${price.toFixed(8)}`;
  };

  const formatLargeNumber = (num) => {
    if (!num) return '-';
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    return `$${num.toLocaleString()}`;
  };

  const formatDate = (date) => {
    if (timeRange === '1') {
      return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
  };

  const priceChange = useMemo(() => {
    if (priceHistory.length < 2) return 0;
    const first = priceHistory[0].price;
    const last = priceHistory[priceHistory.length - 1].price;
    return ((last - first) / first * 100);
  }, [priceHistory]);

  const PriceTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div style={{
          background: '#16161f',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 8,
          padding: '10px 14px',
          fontFamily: "'Space Grotesk', sans-serif"
        }}>
          <div style={{ fontSize: '0.75rem', color: '#71717a', marginBottom: 6 }}>
            {d.time.toLocaleString('fr-FR')}
          </div>
          <div style={{ 
            fontSize: '1.1rem', 
            fontWeight: 600, 
            color: '#e4e4e7',
            fontFamily: "'JetBrains Mono', monospace"
          }}>
            {formatPrice(d.price)}
          </div>
        </div>
      );
    }
    return null;
  };

  const VolumeTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div style={{
          background: '#16161f',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 8,
          padding: '10px 14px',
          fontFamily: "'Space Grotesk', sans-serif"
        }}>
          <div style={{ fontSize: '0.75rem', color: '#71717a', marginBottom: 6 }}>
            {d.time.toLocaleString('fr-FR')}
          </div>
          <div style={{ 
            fontSize: '1rem', 
            fontWeight: 600, 
            color: '#e4e4e7',
            fontFamily: "'JetBrains Mono', monospace"
          }}>
            {formatLargeNumber(d.volume)}
          </div>
        </div>
      );
    }
    return null;
  };

  if (isLoading) {
    return (
      <div className="coin-detail">
        <div className="detail-header">
          <button className="back-btn" onClick={onBack}>
            <ArrowLeft size={20} />
            Retour
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
          <div className="skeleton" style={{ width: 100, height: 100, borderRadius: '50%' }} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="coin-detail">
        <div className="detail-header">
          <button className="back-btn" onClick={onBack}>
            <ArrowLeft size={20} />
            Retour
          </button>
        </div>
        <div style={{ textAlign: 'center', padding: 40, color: '#ef4444' }}>
          {error}
        </div>
      </div>
    );
  }

  const data = coinData?.market_data;
  const isPositive = (data?.price_change_percentage_24h || 0) >= 0;

  return (
    <div className="coin-detail">
      {/* Header */}
      <div className="detail-header">
        <button className="back-btn" onClick={onBack}>
          <ArrowLeft size={20} />
          Retour
        </button>
        
        <div className="coin-title">
          <img src={coinData?.image?.large} alt={coinData?.name} className="coin-logo" />
          <div>
            <h1>{coinData?.name}</h1>
            <span className="coin-symbol">{coinData?.symbol?.toUpperCase()}</span>
            {coinData?.market_cap_rank && (
              <span className="rank-badge">Rang #{coinData.market_cap_rank}</span>
            )}
          </div>
        </div>

        <div className="price-display">
          <span className="current-price">{formatPrice(data?.current_price?.usd)}</span>
          <span className={`price-change ${isPositive ? 'positive' : 'negative'}`}>
            {isPositive ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
            {isPositive ? '+' : ''}{data?.price_change_percentage_24h?.toFixed(2)}%
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon"><DollarSign size={18} /></div>
          <div className="stat-info">
            <span className="stat-label">Market Cap</span>
            <span className="stat-value">{formatLargeNumber(data?.market_cap?.usd)}</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon"><BarChart3 size={18} /></div>
          <div className="stat-info">
            <span className="stat-label">Volume 24h</span>
            <span className="stat-value">{formatLargeNumber(data?.total_volume?.usd)}</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon"><Activity size={18} /></div>
          <div className="stat-info">
            <span className="stat-label">Circulation</span>
            <span className="stat-value">{data?.circulating_supply?.toLocaleString(undefined, {maximumFractionDigits: 0})} {coinData?.symbol?.toUpperCase()}</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon"><Target size={18} /></div>
          <div className="stat-info">
            <span className="stat-label">ATH</span>
            <span className="stat-value">{formatPrice(data?.ath?.usd)}</span>
            <span className="stat-sub negative">{data?.ath_change_percentage?.usd?.toFixed(1)}%</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon"><TrendingDown size={18} /></div>
          <div className="stat-info">
            <span className="stat-label">ATL</span>
            <span className="stat-value">{formatPrice(data?.atl?.usd)}</span>
            <span className="stat-sub positive">+{data?.atl_change_percentage?.usd?.toFixed(1)}%</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon"><Calendar size={18} /></div>
          <div className="stat-info">
            <span className="stat-label">Date ATH</span>
            <span className="stat-value">{data?.ath_date?.usd ? new Date(data.ath_date.usd).toLocaleDateString('fr-FR') : '-'}</span>
          </div>
        </div>
      </div>

      {/* Price Chart */}
      <div className="chart-section">
        <div className="chart-header">
          <h2>
            <Activity size={20} />
            Prix ({timeRange === '1' ? '24h' : timeRange === '7' ? '7 jours' : timeRange === '30' ? '30 jours' : '1 an'})
          </h2>
          <div className="time-filters">
            {[
              { value: '1', label: '24h' },
              { value: '7', label: '7j' },
              { value: '30', label: '30j' },
              { value: '365', label: '1an' }
            ].map(({ value, label }) => (
              <button
                key={value}
                className={timeRange === value ? 'active' : ''}
                onClick={() => setTimeRange(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        
        <div className="chart-summary">
          <span className={`change-indicator ${priceChange >= 0 ? 'positive' : 'negative'}`}>
            {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
          </span>
          <span className="change-label">sur la période</span>
        </div>

        <div className="chart-container" style={{ height: 350 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={priceHistory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={priceChange >= 0 ? '#22c55e' : '#ef4444'} stopOpacity={0.2}/>
                  <stop offset="95%" stopColor={priceChange >= 0 ? '#22c55e' : '#ef4444'} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis
                dataKey="time"
                tickFormatter={formatDate}
                stroke="#71717a"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={['auto', 'auto']}
                tickFormatter={(v) => formatPrice(v).replace('$', '')}
                stroke="#71717a"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                width={60}
              />
              <Tooltip content={<PriceTooltip />} />
              <Area
                type="monotone"
                dataKey="price"
                stroke={priceChange >= 0 ? '#22c55e' : '#ef4444'}
                strokeWidth={2}
                fill="url(#priceGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Volume Chart */}
      <div className="chart-section">
        <div className="chart-header">
          <h2>
            <BarChart3 size={20} />
            Volume
          </h2>
        </div>

        <div className="chart-container" style={{ height: 200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={volumeHistory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis
                dataKey="time"
                tickFormatter={formatDate}
                stroke="#71717a"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tickFormatter={(v) => formatLargeNumber(v).replace('$', '')}
                stroke="#71717a"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                width={50}
              />
              <Tooltip content={<VolumeTooltip />} />
              <Bar dataKey="volume" fill="#3b82f6" fillOpacity={0.6} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Description */}
      {coinData?.description?.en && (
        <div className="description-section">
          <h2><FileText size={20} /> À propos de {coinData?.name}</h2>
          <div 
            className="description-text"
            dangerouslySetInnerHTML={{ 
              __html: coinData.description.en.split('. ').slice(0, 4).join('. ') + '.' 
            }}
          />
        </div>
      )}

      {/* Links */}
      <div className="links-section">
        <h2><Globe size={20} /> Liens</h2>
        <div className="links-grid">
          {coinData?.links?.homepage?.[0] && (
            <a href={coinData.links.homepage[0]} target="_blank" rel="noopener noreferrer" className="link-card">
              <Globe size={18} />
              Site Web
              <ExternalLink size={14} />
            </a>
          )}
          {coinData?.links?.blockchain_site?.[0] && (
            <a href={coinData.links.blockchain_site[0]} target="_blank" rel="noopener noreferrer" className="link-card">
              <Activity size={18} />
              Blockchain
              <ExternalLink size={14} />
            </a>
          )}
          {coinData?.links?.subreddit_url && (
            <a href={coinData.links.subreddit_url} target="_blank" rel="noopener noreferrer" className="link-card">
              <FileText size={18} />
              Reddit
              <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoinDetail;
