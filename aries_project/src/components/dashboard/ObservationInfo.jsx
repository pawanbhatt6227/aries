const observationData = [
  { label: "Instrument Running", value: "None" },
  { label: "Mounted On", value: "N/A" },
  { label: "Observation Status", value: "Idle" },
  { label: "Current Observer", value: "N/A" },
];

const ObservationInfo = () => {
  return (
    <div className="dashboard-card observation-card">
      <h2>Observation Info</h2>

      <div className="status-list">
        {observationData.map((item, index) => (
          <div className="status-row" key={index}>
            <span>{item.label}</span>

            <span className="status-value normal">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ObservationInfo;
