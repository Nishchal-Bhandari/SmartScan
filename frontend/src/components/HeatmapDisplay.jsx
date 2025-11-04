import { motion } from 'framer-motion';

function HeatmapDisplay({ originalImage, heatmapImage, disease, confidence, urgency }) {
  const urgencyColor = {
    High: 'border-red-500',
    Medium: 'border-yellow-500',
    Low: 'border-green-500',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`card border-4 ${urgencyColor[urgency] || 'border-gray-300'}`}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Original Image */}
        <div>
          <h3 className="text-lg font-semibold mb-3 text-navy-900">Original Scan</h3>
          <div className="bg-gray-100 rounded-lg overflow-hidden">
            <img
              src={originalImage}
              alt="Original medical scan"
              className="w-full h-auto"
            />
          </div>
        </div>

        {/* Grad-CAM Heatmap */}
        <div>
          <h3 className="text-lg font-semibold mb-3 text-navy-900">AI Analysis (Grad-CAM)</h3>
          <div className="bg-gray-100 rounded-lg overflow-hidden">
            <img
              src={heatmapImage}
              alt="Grad-CAM heatmap"
              className="w-full h-auto"
            />
          </div>
        </div>
      </div>

      {/* Analysis Summary */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-1">Detected Condition</p>
            <p className="text-lg font-bold text-navy-900">{disease}</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-1">AI Confidence</p>
            <p className="text-lg font-bold text-navy-900">{(confidence * 100).toFixed(1)}%</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-1">Urgency Level</p>
            <span className={`badge-${urgency.toLowerCase()} inline-block`}>
              {urgency}
            </span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm font-semibold text-navy-900 mb-2">🔍 How to read the heatmap:</p>
        <div className="flex items-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-gray-700">High attention regions</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
            <span className="text-gray-700">Moderate attention</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-gray-700">Low attention</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default HeatmapDisplay;
