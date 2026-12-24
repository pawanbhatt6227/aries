const logs = [
  {
    time: "20:30:15",
    message: "Telemetry data received",
    type: "info",
  },
  {
    time: "20:29:45",
    message: "Camera connected successfully",
    type: "success",
  },
  {
    time: "20:29:10",
    message: "Telescope tracking active",
    type: "success",
  },
  {
    time: "20:28:30",
    message: "Weather data updated",
    type: "info",
  },
  {
    time: "20:27:50",
    message: "DCS connection established",
    type: "success",
  },
  {
    time: "20:26:40",
    message: "New observation event",
    type: "warning",
  },
];

const LogsAlerts = () => {
  return (
    <div className="dashboard-card logs-card">
      <h2>Logs & Alerts</h2>

      <div className="logs-container">
        {logs.map((log, index) => (
          <div className="log-item" key={index}>
            <span className={`log-indicator ${log.type}`}></span>

            <div className="log-content">
              <span className="log-time">{log.time}</span>

              <p>{log.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LogsAlerts;
