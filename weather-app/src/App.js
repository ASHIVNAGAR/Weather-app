import React, { useState } from 'react';
import './App.css';

const API_KEY = process.env.REACT_APP_OPENWEATHER_API_KEY;

export default function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchByCity = async (cityName) => {
    if (!API_KEY) {
      setError('No API key found. Put REACT_APP_OPENWEATHER_API_KEY in .env');
      return;
    }
    try {
      setLoading(true);
      setError('');
      setWeather(null);

      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        cityName
      )}&units=metric&appid=${API_KEY}`;

      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Failed to fetch weather');
      setWeather(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchByCoords = async (lat, lon) => {
    if (!API_KEY) {
      setError('No API key found. Put REACT_APP_OPENWEATHER_API_KEY in .env');
      return;
    }
    try {
      setLoading(true);
      setError('');
      setWeather(null);

      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Failed to fetch weather');
      setWeather(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!city) return setError('Please enter a city name');
    fetchByCity(city);
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported by this browser');
      return;
    }
    setError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchByCoords(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        setError(err.message || 'Location permission denied');
      }
    );
  };

  return (
    <div className="app">
      <h1>Weather App</h1>

      <form onSubmit={handleSubmit} className="controls">
        <input
          placeholder="Enter city (eg. London)"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button type="submit">Get Weather</button>
        <button type="button" onClick={handleUseLocation}>
          Use my location
        </button>
      </form>

      {loading && <p>Loading…</p>}
      {error && <p className="error">Error: {error}</p>}

      {weather && (
        <div className="card">
          <h2>
            {weather.name}, {weather.sys?.country}
          </h2>
          <p className="temp">{Math.round(weather.main?.temp)}°C</p>
          <p className="desc">{weather.weather?.[0]?.description}</p>
          {weather.weather?.[0]?.icon && (
            <img
              alt={weather.weather?.[0]?.description}
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
            />
          )}
          <ul className="meta">
            <li>Feels like: {Math.round(weather.main?.feels_like)}°C</li>
            <li>Humidity: {weather.main?.humidity}%</li>
            <li>Wind: {weather.wind?.speed} m/s</li>
          </ul>
        </div>
      )}
    </div>
  );
}
