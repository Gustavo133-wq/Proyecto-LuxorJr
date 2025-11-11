// src/components/PlaybackPanel/GaugeChart.jsx
const Gauge = ({ label, value }) => {
  const percentage = value / 180;
  const rotation = -90 + percentage * 180; // Map 0-180° to -90° to 90°

  return (
    <div className="flex flex-col items-center space-y-4">
      <svg width="140" height="80" viewBox="0 0 140 80">
        {/* Background arc */}
        <path
          d="M10,70 A60,60 0 0,1 130,70"
          fill="none"
          stroke="#374151"
          strokeWidth="15"
        />
        {/* Foreground arc (value indicator) */}
        <path
          d="M10,70 A60,60 0 0,1 130,70"
          fill="none"
          stroke="#3b82f6"
          strokeWidth="10"
          strokeDasharray="188.4"
          strokeDashoffset={188.4 - 188.4 * percentage}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.5s ease" }}
        />

        {/* Needle */}
        <line
          x1="70"
          y1="70"
          x2={70 + 50 * Math.cos((rotation * Math.PI) / 180)}
          y2={70 + 50 * Math.sin((rotation * Math.PI) / 180)}
          stroke="#22c55e"
          strokeWidth="4"
          strokeLinecap="round"
          style={{ transition: "all 0.5s ease" }}
        />
      </svg>

      <p className="text-white text-lg font-semibold">
        {label}: {value}°
      </p>
    </div>
  );
};

export default Gauge;
