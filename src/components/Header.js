import React from 'react';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

const Header = ({ globalData, isLoading }) => {
  const formatNumber = (num) => {
    if (!num) return '-';
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    return num.toLocaleString();
  };

  const marketCapChange = globalData?.market_cap_change_percentage_24h_usd || 0;
  const isPositive = marketCapChange >= 0;

  return (
    <header className="header">
      <div className="header-top">
        <div className="logo-section">
          <div className="logo-icon">
            <Activity size={22} color="white" />
          </div>
          <div className="logo-text">
            <h1>CryptoWatch</h1>
            <span className="tagline">Market Tracker</span>
          </div>
        </div>

        <div className="market-stats">
          <div className="stat-item">
            <span className="stat-label">Cryptos</span>
            <span className="stat-value">
              {isLoading ? '-' : globalData?.active_cryptocurrencies?.toLocaleString() || '-'}
            </span>
          </div>

          <div className="stat-item">
            <span className="stat-label">Marchés</span>
            <span className="stat-value">
              {isLoading ? '-' : globalData?.markets?.toLocaleString() || '-'}
            </span>
          </div>

          <div className="stat-item">
            <span className="stat-label">Market Cap</span>
            <span className="stat-value">
              {isLoading ? '-' : formatNumber(globalData?.total_market_cap?.usd)}
            </span>
          </div>

          <div className="stat-item">
            <span className="stat-label">24h Change</span>
            <span className={`stat-value ${isPositive ? 'positive' : 'negative'}`}>
              {isLoading ? '-' : (
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                  {marketCapChange.toFixed(2)}%
                </span>
              )}
            </span>
          </div>

          <div className="stat-item">
            <span className="stat-label">BTC Dom.</span>
            <span className="stat-value">
              {isLoading ? '-' : `${globalData?.market_cap_percentage?.btc?.toFixed(1) || '-'}%`}
            </span>
          </div>

          <div className="stat-item">
            <span className="stat-label">ETH Dom.</span>
            <span className="stat-value">
              {isLoading ? '-' : `${globalData?.market_cap_percentage?.eth?.toFixed(1) || '-'}%`}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;