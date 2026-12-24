const LatestImage = () => {
  const imagePath = "/images/latest-observation.jpg";

  const handleDownload = () => {
    const link = document.createElement("a");

    link.href = imagePath;

    link.download = "latest-observation.jpg";

    link.click();
  };

  const handleFullscreen = () => {
    const image = document.getElementById("latest-telescope-image");

    if (image && image.requestFullscreen) {
      image.requestFullscreen();
    }
  };

  return (
    <div className="dashboard-card image-card">
      <h2>Latest Image</h2>

      <div className="image-container">
        <img
          id="latest-telescope-image"
          src={imagePath}
          alt="Latest telescope observation"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />

        <div className="image-placeholder">
          <span>✦</span>
          <p>Latest Telescope Observation</p>
          <small>Image preview will appear here</small>
        </div>
      </div>

      <div className="image-actions">
        <button className="download-button" onClick={handleDownload}>
          Download
        </button>

        <button className="fullscreen-button" onClick={handleFullscreen}>
          Fullscreen
        </button>
      </div>
    </div>
  );
};

export default LatestImage;
