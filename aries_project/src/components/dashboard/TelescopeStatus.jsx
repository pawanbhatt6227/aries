const telescopeData = [
  { label: "RA (deg)", value: "125.45", type: "normal" },
  { label: "DEC (deg)", value: "32.67", type: "normal" },
  { label: "Tracking", value: "Active", type: "success" },
  { label: "DCS Status", value: "Connected", type: "success" },
  { label: "Dome Tracking", value: "Active", type: "success" },
  { label: "Weather", value: "Clear", type: "success" },
  { label: "Timestamp", value: "20:30:15 UTC", type: "normal" },
];

const TelescopeStatus = () => {
  return (
    <div className="dashboard-card status-card">
      <h2>Telescope Status</h2>

      <div className="status-list">
        {telescopeData.map((item, index) => (
          <div className="status-row" key={index}>
            <span>{item.label}</span>

            <span className={`status-value ${item.type}`}>
              {item.type === "success" && <span className="status-dot"></span>}

              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TelescopeStatus;
