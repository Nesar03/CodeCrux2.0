import { useEffect, useState } from 'react';
import { NavLink } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import axiosClient, { getErrorMessage } from '../utils/axiosClient'

const AdminDelete = () => {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  useEffect(() => {
    fetchProblems();
  }, []);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const { data } = await axiosClient.get('/problem/getAllProblem');
      setProblems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch problems'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this problem?')) return;
    
    try {
      await axiosClient.delete(`/problem/delete/${id}`);
      setProblems(prev => prev.filter(problem => problem._id !== id));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete problem'));
      console.error(err);
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-base-200 flex justify-center items-center">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-base-200 flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-xl bg-error/10 border border-error/30 text-error text-sm px-5 py-4 flex items-center gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-5 w-5" fill="none" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200 text-base-content">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/25 mb-2">
              Admin
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Delete Problems</h1>
            <p className="text-sm text-base-content/55 mt-1">Permanently remove problems and their associated data</p>
          </div>
          <NavLink
            to="/admin"
            className="btn btn-sm btn-ghost border border-base-300 gap-1.5 text-base-content/75 hover:text-primary hover:border-primary/40"
          >
            <ArrowLeft size={16} />
            Back
          </NavLink>
        </div>

        <div className="overflow-x-auto rounded-2xl bg-base-100 border border-base-300">
          <table className="table w-full text-sm">
            <thead>
              <tr className="bg-base-200/70 border-b border-base-300 text-xs uppercase tracking-wider text-base-content/50">
                <th className="w-12">#</th>
                <th>Title</th>
                <th>Difficulty</th>
                <th>Topic</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-base-300/60">
              {problems.map((problem, index) => (
                <tr key={problem._id} className="hover:bg-base-200/50 transition-colors">
                  <th className="font-mono text-base-content/45">{index + 1}</th>
                  <td className="font-medium text-base-content">{problem.title}</td>
                  <td>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${
                      String(problem.difficulty).toLowerCase() === 'easy'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                        : String(problem.difficulty).toLowerCase() === 'medium'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/25'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/25'
                    }`}>
                      {problem.difficulty}
                    </span>
                  </td>
                  <td>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-base-200 text-base-content/75 border border-base-300">
                      {problem.tags}
                    </span>
                  </td>
                  <td className="text-right">
                    <button
                      onClick={() => handleDelete(problem._id)}
                      className="btn btn-xs sm:btn-sm bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500 hover:text-white font-semibold"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {problems.length === 0 && (
            <p className="text-center py-12 text-sm text-base-content/50">No problems yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDelete;
