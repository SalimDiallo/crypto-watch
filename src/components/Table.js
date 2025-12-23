import React, { useState, useMemo } from 'react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { Star, Search } from 'lucide-react';

const Table = ({ dataCoin, isLoading, onCoinClick }) => {
  const [displayCount, setDisplayCount] = useState(50);
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState([]);

  const formatPrice = (price) => {
    if (!price) return '-';
    if (price >= 1000) return `$${price.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
    if (price >= 1) return `$${price.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
    return `$${price.toFixed(6)}`;
  };

  const formatLargeNumber = (num) => {
    if (!num) return '-';
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    return `$${num.toLocaleString()}`;
  };

  const toggleFavorite = (coinId) => {
    setFavorites(prev => 
      prev.includes(coinId) 
        ? prev.filter(id => id !== coinId)
        : [...prev, coinId]
    );
  };

  const filteredCoins = useMemo(() => {
    if (!dataCoin) return [];
    return dataCoin.filter(coin =>
      coin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      coin.symbol.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [dataCoin, searchQuery]);

  const displayedCoins = filteredCoins.slice(0, displayCount);

  // Get sparkline data for mini chart
  const getSparklineData = (coin) => {
    if (!coin.sparkline_in_7d?.price) return [];
    const prices = coin.sparkline_in_7d.price;
    return prices.filter((_, i) => i % 12 === 0).map(price => ({ price }));
  };

  const SparklineChart = ({ data, isPositive }) => (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <Line
          type="monotone"
          dataKey="price"
          stroke={isPositive ? '#10b981' : '#ef4444'}
          strokeWidth={1.5}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );

  const PercentCell = ({ value }) => {
    if (value === null || value === undefined) return <span className="percent neutral">-</span>;
    const isPositive = value >= 0;
    return (
      <span className={`percent ${isPositive ? 'positive' : 'negative'}`}>
        {isPositive ? '+' : ''}{value.toFixed(2)}%
      </span>
    );
  };

  if (isLoading) {
    return (
      <section className="table-section">
        <div className="table-header-section">
          <h2 className="section-title">Top Cryptomonnaies</h2>
        </div>
        <div className="crypto-table">
          <div className="table-head">
            <span className="th">#</span>
            <span className="th">Nom</span>
            <span className="th">Prix</span>
            <span className="th">Market Cap</span>
            <span className="th hide-tablet">Volume 24h</span>
            <span className="th">1h</span>
            <span className="th">24h</span>
            <span className="th hide-mobile">7j</span>
            <span className="th hide-tablet">30j</span>
            <span className="th hide-tablet">1an</span>
            <span className="th hide-mobile">7j Chart</span>
          </div>
          <div className="table-body">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="loading-row">
                {[...Array(11)].map((_, j) => (
                  <div key={j} className="skeleton-cell" style={{ width: j === 1 ? '60%' : '80%' }} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="table-section">
      <div className="table-header-section">
        <h2 className="section-title">Top Cryptomonnaies</h2>
        
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Search */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 10, 
            background: '#1f2037', 
            padding: '10px 16px', 
            borderRadius: 12,
            border: '1px solid rgba(99, 102, 241, 0.1)'
          }}>
            <Search size={18} color="#64748b" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#f8fafc',
                fontSize: '0.9rem',
                width: 150
              }}
            />
          </div>
          
          {/* Range control */}
          <div className="range-control">
            <label>Afficher Top</label>
            <div className="range-input-group">
              <input
                type="text"
                value={displayCount}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 1;
                  setDisplayCount(Math.min(100, Math.max(1, val)));
                }}
              />
              <input
                type="range"
                min="1"
                max="100"
                value={displayCount}
                onChange={(e) => setDisplayCount(parseInt(e.target.value))}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="crypto-table">
        <div className="table-head">
          <span className="th">#</span>
          <span className="th">Nom</span>
          <span className="th">Prix</span>
          <span className="th">Market Cap</span>
          <span className="th hide-tablet">Volume 24h</span>
          <span className="th">1h</span>
          <span className="th">24h</span>
          <span className="th hide-mobile">7j</span>
          <span className="th hide-tablet">30j</span>
          <span className="th hide-tablet">1an</span>
          <span className="th hide-mobile">7j Chart</span>
        </div>

        <div className="table-body">
          {displayedCoins.map((coin, index) => {
            const sparklineData = getSparklineData(coin);
            const is7dPositive = (coin.price_change_percentage_7d_in_currency || 0) >= 0;
            
            return (
              <div 
                key={coin.id} 
                className="table-row"
                style={{ animationDelay: `${index * 20}ms`, cursor: 'pointer' }}
                onClick={() => onCoinClick && onCoinClick(coin.id)}
              >
                <div className="td">
                  <button 
                    className={`favorite-btn ${favorites.includes(coin.id) ? 'active' : ''}`}
                    onClick={(e) => { e.stopPropagation(); toggleFavorite(coin.id); }}
                  >
                    <Star size={16} fill={favorites.includes(coin.id) ? 'currentColor' : 'none'} />
                  </button>
                  <span className="rank">{index + 1}</span>
                </div>
                
                <div className="td coin-info">
                  <div className="coin-icon">
                    <img src={coin.image} alt={coin.name} loading="lazy" />
                  </div>
                  <div className="coin-details">
                    <span className="coin-name">{coin.name}</span>
                    <span className="coin-symbol">{coin.symbol}</span>
                  </div>
                </div>
                
                <div className="td price">{formatPrice(coin.current_price)}</div>
                <div className="td market-cap">{formatLargeNumber(coin.market_cap)}</div>
                <div className="td volume hide-tablet">{formatLargeNumber(coin.total_volume)}</div>
                
                <div className="td">
                  <PercentCell value={coin.price_change_percentage_1h_in_currency} />
                </div>
                <div className="td">
                  <PercentCell value={coin.price_change_percentage_24h} />
                </div>
                <div className="td hide-mobile">
                  <PercentCell value={coin.price_change_percentage_7d_in_currency} />
                </div>
                <div className="td hide-tablet">
                  <PercentCell value={coin.price_change_percentage_30d_in_currency} />
                </div>
                <div className="td hide-tablet">
                  <PercentCell value={coin.price_change_percentage_1y_in_currency} />
                </div>
                
                <div className="td hide-mobile mini-chart">
                  {sparklineData.length > 0 && (
                    <SparklineChart data={sparklineData} isPositive={is7dPositive} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {filteredCoins.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>Aucune cryptomonnaie trouvée</h3>
          <p>Essayez une autre recherche</p>
        </div>
      )}
    </section>
  );
};

export default Table;