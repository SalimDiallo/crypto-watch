import axios from 'axios';
import React, { useEffect, useState } from 'react';
import Header from './components/Header';
import ChartsSection from './components/ChartsSection';
import Table from './components/Table';

const App = () => {
  const [dataCoin, setDataCoin] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [globalData, setGlobalData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [coinsRes, globalRes] = await Promise.all([
          axios.get(
            `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=true&price_change_percentage=1h%2C24h%2C7d%2C14d%2C30d%2C200d%2C1y`
          ),
          axios.get('https://api.coingecko.com/api/v3/global')
        ]);
        setDataCoin(coinsRes.data);
        setGlobalData(globalRes.data.data);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setIsLoading(false);
      }
    };

    fetchData();
    
    // Refresh data every 60 seconds
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="app-container">
      <Header globalData={globalData} isLoading={isLoading} />
      <ChartsSection data={dataCoin} isLoading={isLoading} />
      <Table dataCoin={dataCoin} isLoading={isLoading} />
    </div>
  );
};

export default App;