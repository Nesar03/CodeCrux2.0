import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import axiosClient, { getErrorMessage } from '../utils/axiosClient';
import ProblemForm from './ProblemForm';
import { buildDefaults } from './problemFormUtils';

function AdminPanel() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const onSubmit = async (data) => {
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      await axiosClient.post('/problem/create', data);
      setSuccess('Problem created successfully');
      setTimeout(() => navigate('/admin'), 1200);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create problem'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-base-200 text-base-content">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 mb-2">
              Admin
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Create Problem</h1>
            <p className="text-sm text-base-content/55 mt-1">Add a new problem with test cases, starter code, and reference solutions</p>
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
        {success && (
          <div className="mb-5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm px-4 py-3">
            {success}
          </div>
        )}

        <ProblemForm
          defaultValues={buildDefaults(null)}
          onSubmit={onSubmit}
          submitLabel="Create Problem"
          submitting={submitting}
        />
      </div>
    </div>
  );
}

export default AdminPanel;
