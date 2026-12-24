const weatherData = [
  { label: "Temperature", value: "12 °C" },
  { label: "Humidity", value: "45 %" },
  { label: "Wind Speed", value: "8 m/s" },
  { label: "Dew Point", value: "4 °C" },
];

const WeatherParameters = () => {
  return (
    <div className="dashboard-card status-card">
      <h2>Weather Parameters</h2>

      <div className="status-list">
        {weatherData.map((item, index) => (
          <div className="status-row" key={index}>
            <span>{item.label}</span>

            <span className="status-value normal">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WeatherParameters;
