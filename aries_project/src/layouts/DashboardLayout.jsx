import "./Dashboard.css";

import DashboardHeader from "../components/dashboard/DashboardHeader";
import TelescopeStatus from "../components/dashboard/TelescopeStatus";
import InstrumentStatus from "../components/dashboard/InstrumentStatus";
import WeatherParameters from "../components/dashboard/WeatherParameters";
import LatestImage from "../components/dashboard/LatestImage";
import ObservationInfo from "../components/dashboard/ObservationInfo";
import LogsAlerts from "../components/dashboard/LogsAlerts";

const Dashboard = () => {
  return (
    <div className="dashboard">
      {/* HEADER */}

      <DashboardHeader />

      {/* MAIN DASHBOARD */}

      <main className="dashboard-grid">
        {/* LEFT COLUMN */}

        <section className="left-column">
          <TelescopeStatus />

          <InstrumentStatus />

          <WeatherParameters />
        </section>

        {/* CENTER COLUMN */}

        <section className="center-column">
          <LatestImage />
        </section>

        {/* RIGHT COLUMN */}

        <section className="right-column">
          <ObservationInfo />

          <LogsAlerts />
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
