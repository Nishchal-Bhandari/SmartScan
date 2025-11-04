import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Upload, TrendingUp, Users, Activity, AlertTriangle, Clock, Eye } from 'lucide-react';
import RiskChart from '../components/RiskChart';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [statsRes, resultsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/stats', { headers }),
        axios.get('http://localhost:5000/api/results', { headers }),
      ]);

      setStats(statsRes.data);
      setResults(resultsRes.data.results);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUrgencyIcon = (urgency) => {
    switch (urgency) {
      case 'High':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'Medium':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      default:
        return <Activity className="w-5 h-5 text-green-600" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold text-navy-900 mb-2">Smart Triage Dashboard</h1>
        <p className="text-gray-600">AI-powered patient prioritization and medical imaging analysis</p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card bg-gradient-to-br from-navy-900 to-navy-800 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-steel text-sm mb-1">Total Scans</p>
              <p className="text-3xl font-bold">{stats?.total_scans || 0}</p>
            </div>
            <TrendingUp className="w-10 h-10 text-steel" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card bg-gradient-to-br from-red-500 to-red-600 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm mb-1">High Priority</p>
              <p className="text-3xl font-bold">{stats?.urgency_distribution?.High || 0}</p>
            </div>
            <AlertTriangle className="w-10 h-10 text-red-100" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-100 text-sm mb-1">Medium Priority</p>
              <p className="text-3xl font-bold">{stats?.urgency_distribution?.Medium || 0}</p>
            </div>
            <Clock className="w-10 h-10 text-yellow-100" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card bg-gradient-to-br from-green-500 to-green-600 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm mb-1">Low Priority</p>
              <p className="text-3xl font-bold">{stats?.urgency_distribution?.Low || 0}</p>
            </div>
            <Activity className="w-10 h-10 text-green-100" />
          </div>
        </motion.div>
      </div>

      {/* Charts */}
      {stats && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-8"
        >
          <RiskChart
            urgencyDistribution={stats.urgency_distribution}
            diseaseDistribution={stats.disease_distribution}
          />
        </motion.div>
      )}

      {/* Recent Scans Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-navy-900">Recent Scans</h2>
          <Link to="/upload" className="btn-primary flex items-center space-x-2">
            <Upload className="w-4 h-4" />
            <span>Upload New Scan</span>
          </Link>
        </div>

        {results.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No scans uploaded yet</p>
            <Link to="/upload" className="text-navy-800 hover:underline mt-2 inline-block">
              Upload your first scan →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Patient</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Disease</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Confidence</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Urgency</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {results.slice(0, 10).map((result) => (
                  <tr key={result.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-navy-900">{result.patient_name}</p>
                        <p className="text-sm text-gray-500">ID: {result.patient_id}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-navy-900">{result.disease_detected}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                          <div
                            className="bg-navy-800 h-2 rounded-full"
                            style={{ width: `${result.severity_score * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-semibold text-gray-700">
                          {(result.severity_score * 100).toFixed(0)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        {getUrgencyIcon(result.urgency)}
                        <span className={`badge-${result.urgency.toLowerCase()}`}>
                          {result.urgency}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(result.timestamp).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        to={`/result/${result.id}`}
                        className="flex items-center space-x-1 text-navy-800 hover:text-navy-700 font-semibold"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default Dashboard;
