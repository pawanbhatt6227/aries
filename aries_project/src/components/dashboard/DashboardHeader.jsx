import { useEffect, useState } from "react";
import "./DashboardHeader.css";

const DashboardHeader = () => {
  const [time, setTime] = useState({
    utc: "",
    ist: "",
  });

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();

      setTime({
        utc: now.toLocaleTimeString("en-GB", {
          timeZone: "UTC",
          hour12: false,
        }),

        ist: now.toLocaleTimeString("en-GB", {
          timeZone: "Asia/Kolkata",
          hour12: false,
        }),
      });
    };

    updateTime();

    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    console.log("Logout clicked");
  };

  return (
    <header className="dashboard-header">
      <div className="header-brand">
        <div className="aries-logo">A</div>

        <div className="header-title">
          <h2>ARIES</h2>
          <span>3.6m Devasthal Optical Telescope</span>
        </div>
      </div>

      <div className="header-clock">
        <div className="clock-item">
          <span className="clock-label">UTC</span>
          <span>{time.utc}</span>
        </div>

        <div className="clock-item">
          <span className="clock-label">IST</span>
          <span>{time.ist}</span>
        </div>
      </div>

      <div className="header-user">
        <div className="user-info">
          <span className="user-avatar">V</span>

          <div>
            <p>Viewer</p>
            <small>Read Only Access</small>
          </div>
        </div>

        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
};

export default DashboardHeader;
