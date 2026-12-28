import { useEffect, useState } from 'react';
import { NavLink, useNavigate, useParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import axiosClient, { getErrorMessage } from '../utils/axiosClient';
import ProblemForm from './ProblemForm';
import { buildDefaults } from './problemFormUtils';

const getDifficultyBadge = (difficulty) => {
  switch (String(difficulty || '').toLowerCase()) {
    case 'easy': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25';
    case 'medium': return 'bg-amber-500/10 text-amber-400 border-amber-500/25';
    case 'hard': return 'bg-rose-500/10 text-rose-400 border-rose-500/25';
    default: return 'bg-base-200 text-base-content/60 border-base-300';
  }
};

// List of problems to pick from
function ProblemList() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await axiosClient.get('/problem/getAllProblem');
        setProblems(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to fetch problems'));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-base-200 flex justify-center items-center">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200 text-base-content">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/25 mb-2">
              Admin
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Update Problems</h1>
            <p className="text-sm text-base-content/55 mt-1">Select a problem to edit its description, test cases, or code</p>
          </div>
          <NavLink
            to="/admin"
            className="btn btn-sm btn-ghost border border-base-300 gap-1.5 text-base-content/75 hover:text-primary hover:border-primary/40"
          >
            <ArrowLeft size={16} />
            Back
          </NavLink>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-error/10 border border-error/30 text-error text-sm px-4 py-3">
            {error}
          </div>
        )}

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
              {problems.map((p, i) => (
                <tr key={p._id} className="hover:bg-base-200/50 transition-colors">
                  <th className="font-mono text-base-content/45">{i + 1}</th>
                  <td className="font-medium text-base-content">{p.title}</td>
                  <td>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${getDifficultyBadge(p.difficulty)}`}>
                      {p.difficulty}
                    </span>
                  </td>
                  <td>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-base-200 text-base-content/75 border border-base-300">
                      {p.tags}
                    </span>
                  </td>
                  <td className="text-right">
                    <NavLink
                      to={`/admin/update/${p._id}`}
                      className="btn btn-xs sm:btn-sm bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500 hover:text-base-200 font-semibold"
                    >
                      Edit
                    </NavLink>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {problems.length === 0 && !error && (
            <p className="text-center py-12 text-sm text-base-content/50">No problems yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

// Edit form for one problem
function EditProblem({ problemId }) {
  const navigate = useNavigate();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await axiosClient.get(`/problem/problemById/${problemId}`);
        setProblem(data);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load problem'));
      } finally {
        setLoading(false);
      }
    })();
  }, [problemId]);

  const onSubmit = async (data) => {
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      await axiosClient.put(`/problem/update/${problemId}`, data);
      setSuccess('Problem updated successfully');
      setTimeout(() => navigate('/admin/update'), 1200);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update problem'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-base-200 flex justify-center items-center">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200 text-base-content">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/25 mb-2">
              Admin
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Edit Problem</h1>
            <p className="text-sm text-base-content/55 mt-1">Update details, test cases, starter code, or reference solutions</p>
          </div>
          <NavLink
            to="/admin/update"
            className="btn btn-sm btn-ghost border border-base-300 gap-1.5 text-base-content/75 hover:text-primary hover:border-primary/40"
          >
            <ArrowLeft size={16} />
            Back
          </NavLink>
        </div>

        {error && (
          <div className="mb-5 rounded-xl bg-error/10 border border-error/30 text-error text-sm px-4 py-3">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm px-4 py-3">
            {success}
          </div>
        )}

        {problem && (
          <ProblemForm
            defaultValues={buildDefaults(problem)}
            onSubmit={onSubmit}
            submitLabel="Save Changes"
            submitting={submitting}
          />
        )}
      </div>
    </div>
  );
}

function AdminUpdate() {
  const { problemId } = useParams();
  return problemId ? <EditProblem key={problemId} problemId={problemId} /> : <ProblemList />;
}

export default AdminUpdate;
