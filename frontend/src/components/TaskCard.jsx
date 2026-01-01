import { useNavigate } from 'react-router-dom';
import { CalendarIcon, AcademicCapIcon } from '@heroicons/react/24/outline';

const TaskCard = ({ task, onDelete }) => {
  const navigate = useNavigate();

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusColor = (status) => {
    return status === 'completed'
      ? 'bg-green-100 text-green-800 border-green-300'
      : 'bg-blue-100 text-blue-800 border-blue-300';
  };

  const getUrgencyColor = (deadline) => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays <= 1) return 'border-l-4 border-l-red-500';
    if (diffDays <= 7) return 'border-l-4 border-l-yellow-500';
    return 'border-l-4 border-l-green-500';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const deadline = new Date(task.deadline);
  const now = new Date();
  const diffTime = deadline - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return (
    <div
      className={`bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow ${getUrgencyColor(
        task.deadline
      )}`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            {task.judul}
          </h3>
          {task.deskripsi && (
            <p className="text-gray-600 text-sm mb-3">{task.deskripsi}</p>
          )}
        </div>
        <div className="flex space-x-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${getPriorityColor(
              task.priority
            )}`}
          >
            {task.priority.toUpperCase()}
          </span>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
              task.status
            )}`}
          >
            {task.status === 'completed' ? 'Completed' : 'Pending'}
          </span>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center text-gray-600 text-sm">
          <AcademicCapIcon className="h-5 w-5 mr-2" />
          <span>{task.mataKuliah}</span>
        </div>
        <div className="flex items-center text-gray-600 text-sm">
          <CalendarIcon className="h-5 w-5 mr-2" />
          <span>{formatDate(task.deadline)}</span>
          {diffDays >= 0 && (
            <span className="ml-2 text-xs">
              ({diffDays === 0 ? 'Due today' : `${diffDays} days left`})
            </span>
          )}
          {diffDays < 0 && (
            <span className="ml-2 text-xs text-red-600">Overdue</span>
          )}
        </div>
      </div>

      <div className="flex space-x-2 pt-4 border-t">
        <button
          onClick={() => navigate(`/tasks/edit/${task._id}`)}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(task._id)}
          className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
