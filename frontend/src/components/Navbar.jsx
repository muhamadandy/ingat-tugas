import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Cog6ToothIcon } from '@heroicons/react/24/outline';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/dashboard" className="flex items-center space-x-2">
            <span className="text-xl font-bold">IngatTugas</span>
          </Link>
          
          <div className="flex items-center space-x-4">
            {user && (
              <>
                <Link
                  to="/settings"
                  className="flex items-center space-x-1 text-white hover:text-blue-200 transition-colors"
                  title="Pengaturan"
                >
                  <Cog6ToothIcon className="h-5 w-5" />
                  <span className="text-sm font-medium">Pengaturan</span>
                </Link>
                <span className="text-sm">Hello, {user.nama}</span>
                <button
                  onClick={handleLogout}
                  className="bg-blue-700 hover:bg-blue-800 px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
