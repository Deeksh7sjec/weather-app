import { useState } from "react";
import "./App.css";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<any>(null);
  const [airQuality, setAirQuality] = useState<any>(null);
  const [forecast, setForecast] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [bgClass, setBgClass] = useState("default");

  const apiKey = "4aff1ed044eff951f06afd4b9500844a";

  const changeBackground = (condition: string) => {
    const weatherType = condition.toLowerCase();

    if (weatherType === "clear") {
      setBgClass("clear");
    } else if (weatherType === "clouds") {
      setBgClass("clouds");
    } else if (weatherType === "rain") {
      setBgClass("rain");
    } else {
      setBgClass("default");
    }
  };

  const getWeather = async () => {
    setLoading(true);
    setError("");

    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
    );

    const data = await response.json();

    if (data.cod === "404") {
      setLoading(false);
      setError("City not found");
      setWeather(null);
      setForecast([]);
      return;
    }

    setWeather(data);
    const airResponse = await fetch(
  `https://api.openweathermap.org/data/2.5/air_pollution?lat=${data.coord.lat}&lon=${data.coord.lon}&appid=${apiKey}`
);

const airData = await airResponse.json();

setAirQuality(airData.list[0]);
    changeBackground(data.weather[0].main);

    const forecastResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
    );

    const forecastData = await forecastResponse.json();

    setForecast(
      forecastData.list.filter((item: any) =>
        item.dt_txt.includes("12:00:00")
      )
    );

    setLoading(false);
  };

  const getLocationWeather = () => {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        setLoading(true);
        setError("");

        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
        );

        const data = await response.json();

        setWeather(data);
        const airResponse = await fetch(
  `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`
);

const airData = await airResponse.json();

setAirQuality(airData.list[0]);
        changeBackground(data.weather[0].main);

        const forecastResponse = await fetch(
          `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
        );

        const forecastData = await forecastResponse.json();

        setForecast(
          forecastData.list.filter((item: any) =>
            item.dt_txt.includes("12:00:00")
          )
        );

        setLoading(false);
      },
      () => {
        setError("Location access denied");
      }
    );
  };

  const chartData = forecast.slice(0, 5).map((item) => ({
  date: new Date(item.dt_txt).toLocaleDateString(),
  temp: item.main.temp,
}));

  return (
    <div className={`container ${bgClass}`}>
      <h1>🌤 Weather App</h1>

      <div className="search-box">
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              getWeather();
            }
          }}
          placeholder="Enter city name"
        />

        <button onClick={getWeather}>Search</button>

        <button onClick={getLocationWeather}>📍 My Location</button>
      </div>

      {loading && <p className="loading">Loading...</p>}

      {error && <p className="error">{error}</p>}

      {weather && weather.main && (
        <div className="weather-dashboard">
          
            
          <div className="current-header">
            <div>
              <h2>{weather.name}</h2>
              <p>Current Weather</p>
            </div>
          </div>

          <div>
  <span>Sunrise</span>
  <strong>
    {new Date(weather.sys.sunrise * 1000).toLocaleTimeString()}
  </strong>
</div>

<div>
  <span>Sunset</span>
  <strong>
    {new Date(weather.sys.sunset  * 1000).toLocaleTimeString()}
  </strong>
</div>

          <div className="main-weather">
            <img
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`}
              alt="Weather Icon"
            />

            <h3>{weather.main.temp}°C</h3>

            <div>
              <h4>{weather.weather[0].description}</h4>
              <p>Feels like {weather.main.feels_like}°C</p>
            </div>
          </div>

          <div className="weather-grid">
            <div>
              <span>Humidity</span>
              <strong>{weather.main.humidity}%</strong>
            </div>

            <div>
              <span>Wind</span>
              <strong>{weather.wind.speed} m/s</strong>
            </div>

            <div>
              <span>Pressure</span>
              <strong>{weather.main.pressure} hPa</strong>
            </div>

            <div>
              <span>Visibility</span>
              <strong>{weather.visibility / 1000} km</strong>
            </div>
          </div>
        </div>
      )}

      {forecast.length > 0 && (
        <div className="forecast-section">
          <h2>5 Day Forecast</h2>

          <div className="forecast-container">
            {forecast.slice(0, 5).map((item, index) => (
              <div className="forecast-card" key={index}>
                <p>{new Date(item.dt_txt).toLocaleDateString()}</p>

                <img
                  src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
                  alt="forecast icon"
                />

                <h3>{item.main.temp}°C</h3>

                <p>{item.weather[0].description}</p>
              </div>
            ))}
          </div>
        </div>
        
      )}
      {chartData.length > 0 && (
  <div className="chart-section">
    <h2>Temperature Trend</h2>

    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={chartData}>
        <XAxis
  dataKey="date"
  stroke="#ffffff"
/>

<YAxis
  stroke="#ffffff"
/>
        <Tooltip
  contentStyle={{
    backgroundColor: "#4f46a5",
    border: "none",
    borderRadius: "10px",
    color: "white",
  }}
/>
        <Line
  type="monotone"
  dataKey="temp"
  stroke="#ffffff"
  strokeWidth={4}
  dot={{ r: 6 }}
  activeDot={{ r: 8 }}
/>


      </LineChart>
    </ResponsiveContainer>
  </div>
)}


      {airQuality && (
  <div className="air-section">
    <h2>Air Quality Index</h2>

    <div className="air-grid">
      <div>
        <span>AQI</span>
        <strong>{airQuality.main.aqi}</strong>
      </div>

      <div>
        <span>PM2.5</span>
        <strong>{airQuality.components.pm2_5}</strong>
      </div>

      <div>
        <span>PM10</span>
        <strong>{airQuality.components.pm10}</strong>
      </div>

      <div>
        <span>CO</span>
        <strong>{airQuality.components.co}</strong>
      </div>

      <div>
        <span>NO₂</span>
        <strong>{airQuality.components.no2}</strong>
      </div>

      <div>
        <span>SO₂</span>
        <strong>{airQuality.components.so2}</strong>
      </div>
    </div>
  </div>
)}
    </div>
  );
}

export default App;