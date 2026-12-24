const instrumentData = [
  { label: "Camera", value: "Connected", type: "success" },
  { label: "Filter Wheel", value: "Connected", type: "success" },
  { label: "Exposure Time", value: "30 sec", type: "normal" },
  { label: "Cooling Temperature", value: "-80 °C", type: "normal" },
];

const InstrumentStatus = () => {
  return (
    <div className="dashboard-card status-card">
      <h2>Instrument Status</h2>

      <div className="status-list">
        {instrumentData.map((item, index) => (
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

export default InstrumentStatus;
