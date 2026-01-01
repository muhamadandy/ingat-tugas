import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import { toast } from '../utils/toast';

const TaskForm = () => {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    judul: '',
    deskripsi: '',
    mataKuliah: '',
    deadline: '',
    priority: 'medium',
    status: 'pending',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEdit) {
      fetchTask();
    }
  }, [id, isEdit]);

  const fetchTask = async () => {
    try {
      setLoading(true);
      const response = await api.get('/tasks');
      const task = response.data.find((t) => t._id === id);
      
      if (task) {
        // Format deadline for input (YYYY-MM-DDTHH:mm)
        const deadline = new Date(task.deadline);
        const formattedDeadline = deadline.toISOString().slice(0, 16);
        
        setFormData({
          judul: task.judul,
          deskripsi: task.deskripsi || '',
          mataKuliah: task.mataKuliah,
          deadline: formattedDeadline,
          priority: task.priority,
          status: task.status,
        });
      } else {
        toast.error('Task not found');
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Error fetching task:', error);
      toast.error('Failed to load task');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error for this field
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.judul.trim()) {
      newErrors.judul = 'Judul is required';
    }
    
    if (!formData.mataKuliah.trim()) {
      newErrors.mataKuliah = 'Mata kuliah is required';
    }
    
    if (!formData.deadline) {
      newErrors.deadline = 'Deadline is required';
    } else {
      const deadline = new Date(formData.deadline);
      if (deadline < new Date() && formData.status !== 'completed') {
        newErrors.deadline = 'Deadline cannot be in the past';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        deadline: new Date(formData.deadline).toISOString(),
      };

      if (isEdit) {
        await api.put(`/tasks/${id}`, payload);
        toast.success('Task updated successfully!');
      } else {
        await api.post('/tasks', payload);
        toast.success('Task created successfully!');
      }
      
      navigate('/dashboard');
    } catch (error) {
      console.error('Error saving task:', error);
      const message = error.response?.data?.message || 'Failed to save task';
      toast.error(message);
      
      if (error.response?.data?.errors) {
        setErrors(
          error.response.data.errors.reduce((acc, err) => {
            acc[err.param || err.path] = err.msg || err.message;
            return acc;
          }, {})
        );
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEdit) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading task...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {isEdit ? 'Edit Task' : 'Create New Task'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="judul" className="block text-sm font-medium text-gray-700">
                  Judul <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="judul"
                  name="judul"
                  value={formData.judul}
                  onChange={handleChange}
                  className={`mt-1 block w-full px-3 py-2 border ${
                    errors.judul ? 'border-red-300' : 'border-gray-300'
                  } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                  placeholder="Enter task title"
                />
                {errors.judul && (
                  <p className="mt-1 text-sm text-red-600">{errors.judul}</p>
                )}
              </div>

              <div>
                <label htmlFor="mataKuliah" className="block text-sm font-medium text-gray-700">
                  Mata Kuliah <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="mataKuliah"
                  name="mataKuliah"
                  value={formData.mataKuliah}
                  onChange={handleChange}
                  className={`mt-1 block w-full px-3 py-2 border ${
                    errors.mataKuliah ? 'border-red-300' : 'border-gray-300'
                  } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                  placeholder="Enter subject/course name"
                />
                {errors.mataKuliah && (
                  <p className="mt-1 text-sm text-red-600">{errors.mataKuliah}</p>
                )}
              </div>

              <div>
                <label htmlFor="deskripsi" className="block text-sm font-medium text-gray-700">
                  Deskripsi
                </label>
                <textarea
                  id="deskripsi"
                  name="deskripsi"
                  rows="4"
                  value={formData.deskripsi}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter task description (optional)"
                />
              </div>

              <div>
                <label htmlFor="deadline" className="block text-sm font-medium text-gray-700">
                  Deadline <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  id="deadline"
                  name="deadline"
                  value={formData.deadline}
                  onChange={handleChange}
                  className={`mt-1 block w-full px-3 py-2 border ${
                    errors.deadline ? 'border-red-300' : 'border-gray-300'
                  } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                />
                {errors.deadline && (
                  <p className="mt-1 text-sm text-red-600">{errors.deadline}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="priority" className="block text-sm font-medium text-gray-700">
                    Priority
                  </label>
                  <select
                    id="priority"
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                {isEdit && (
                  <div>
                    <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                      Status
                    </label>
                    <select
                      id="status"
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Saving...' : isEdit ? 'Update Task' : 'Create Task'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-md font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default TaskForm;
