import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

function RiskChart({ urgencyDistribution, diseaseDistribution }) {
  // Prepare urgency data
  const urgencyData = [
    { name: 'High Priority', value: urgencyDistribution.High || 0, color: '#EF4444' },
    { name: 'Medium Priority', value: urgencyDistribution.Medium || 0, color: '#F59E0B' },
    { name: 'Low Priority', value: urgencyDistribution.Low || 0, color: '#10B981' },
  ];

  // Prepare disease data for bar chart
  const diseaseData = Object.entries(diseaseDistribution || {}).map(([name, value]) => ({
    name: name.length > 15 ? name.substring(0, 15) + '...' : name,
    count: value,
  }));

  const COLORS = ['#EF4444', '#F59E0B', '#10B981'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Urgency Distribution Pie Chart */}
      <div className="card">
        <h3 className="text-lg font-bold text-navy-900 mb-4">Urgency Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={urgencyData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {urgencyData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            Total Scans: {urgencyData.reduce((sum, item) => sum + item.value, 0)}
          </p>
        </div>
      </div>

      {/* Disease Distribution Bar Chart */}
      <div className="card">
        <h3 className="text-lg font-bold text-navy-900 mb-4">Disease Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={diseaseData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="name" 
              angle={-45}
              textAnchor="end"
              height={100}
              tick={{ fontSize: 12 }}
            />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#1B263B" />
          </BarChart>
        </ResponsiveContainer>
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            Conditions Detected: {diseaseData.length}
          </p>
        </div>
      </div>
    </div>
  );
}

export default RiskChart;
