import { Link, useNavigate } from 'react-router-dom';
import { Home, Upload, Activity, LogOut, Stethoscope } from 'lucide-react';

function Navbar({ username, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <nav className="bg-navy-900 text-white shadow-2xl sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Brand */}
          <Link to="/dashboard" className="flex items-center space-x-3 group">
            <div className="bg-navy-700 p-2 rounded-lg group-hover:bg-steel transition-colors">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">SmartScan</h1>
              <p className="text-xs text-steel">AI-Powered Medical Imaging</p>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-6">
            <Link
              to="/dashboard"
              className="flex items-center space-x-2 hover:text-steel transition-colors"
            >
              <Home className="w-5 h-5" />
              <span className="font-medium">Dashboard</span>
            </Link>

            <Link
              to="/upload"
              className="flex items-center space-x-2 hover:text-steel transition-colors"
            >
              <Upload className="w-5 h-5" />
              <span className="font-medium">Upload Scan</span>
            </Link>

            {/* User Info */}
            <div className="flex items-center space-x-4 ml-6 pl-6 border-l border-navy-700">
              <div className="flex items-center space-x-2">
                <Activity className="w-5 h-5 text-green-400" />
                <span className="text-sm font-medium">{username}</span>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 bg-navy-800 hover:bg-red-600 px-4 py-2 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm font-medium">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
