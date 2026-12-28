import { useEffect, useState } from 'react';
import { NavLink } from 'react-router'; // Fixed import
import { useDispatch, useSelector } from 'react-redux';
import axiosClient from '../utils/axiosClient';
import { logoutUser } from '../authSlice';

function Homepage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [filters, setFilters] = useState({
    difficulty: 'all',
    tag: 'all',
    status: 'all' 
  });

  useEffect(() => {
    const fetchProblems = async () => {
      try {
        const { data } = await axiosClient.get('/problem/getAllProblem');
        setProblems(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Error fetching problems:', error);
      }
    };

    const fetchSolvedProblems = async () => {
      try {
        const { data } = await axiosClient.get('/problem/problemSolvedByUser');
        setSolvedProblems(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Error fetching solved problems:', error);
      }
    };

    fetchProblems();
    if (user) fetchSolvedProblems();
  }, [user]);

  const handleLogout = () => {
    dispatch(logoutUser());
    setSolvedProblems([]); // Clear solved problems on logout
  };

  const filteredProblems = problems.filter(problem => {
    const difficultyMatch = filters.difficulty === 'all' || problem.difficulty === filters.difficulty;
    const tagMatch = filters.tag === 'all' || problem.tags === filters.tag;
    const statusMatch = filters.status === 'all' ||
                      (filters.status === 'solved' && solvedProblems.some(sp => sp._id === problem._id));
    return difficultyMatch && tagMatch && statusMatch;
  });

  return (
    <div className="min-h-screen bg-base-200 text-base-content">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-30 bg-base-100/80 backdrop-blur-md border-b border-base-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <NavLink to="/" className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight hover:opacity-90 transition-opacity">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 border border-primary/30 text-primary font-mono text-sm">
              &lt;/&gt;
            </span>
            <span>
              Code<span className="text-primary">Crux</span>
            </span>
          </NavLink>

          <div className="flex items-center gap-3">
            <div className="dropdown dropdown-end">
              <div
                tabIndex={0}
                role="button"
                className="flex items-center gap-2.5 rounded-full bg-base-200/80 border border-base-300 pl-1.5 pr-3.5 py-1 hover:border-primary/40 transition-colors cursor-pointer"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary/20 text-primary text-xs font-bold uppercase">
                  {user?.firstName?.charAt(0) || 'U'}
                </span>
                <span className="text-sm font-medium">{user?.firstName}</span>
              </div>
              <ul tabIndex={0} className="mt-2.5 p-1.5 shadow-xl menu menu-sm dropdown-content bg-base-100 border border-base-300 rounded-xl w-48 z-50">
                {user?.role === 'admin' && (
                  <li>
                    <NavLink to="/admin" className="rounded-lg py-2 hover:bg-primary/10 hover:text-primary font-medium">
                      Admin Panel
                    </NavLink>
                  </li>
                )}
                <li>
                  <button onClick={handleLogout} className="rounded-lg py-2 hover:bg-error/10 hover:text-error font-medium">
                    Logout
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Page Heading */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Problem Set</h1>
          <p className="text-sm text-base-content/55 mt-1">Sharpen your data structures and algorithms skills</p>
        </div>

        {/* Quick Stats Header */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="p-5 rounded-2xl bg-base-100 border border-base-300 hover:border-primary/30 transition-colors">
            <div className="text-xs uppercase font-semibold tracking-wider text-base-content/50">Total Solved</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold font-mono text-base-content">{solvedProblems.length}</span>
              <span className="text-sm font-mono text-base-content/40">/ {problems.length}</span>
            </div>
            <div className="mt-3 h-1.5 w-full rounded-full bg-base-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${problems.length > 0 ? Math.min(100, Math.round((solvedProblems.length / problems.length) * 100)) : 0}%` }}
              />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-base-100 border border-emerald-500/20 hover:border-emerald-500/40 transition-colors">
            <div className="text-xs uppercase font-semibold tracking-wider text-emerald-400">Easy</div>
            <div className="mt-2 text-3xl font-extrabold font-mono text-emerald-400">
              {solvedProblems.filter(p => p.difficulty?.toLowerCase() === 'easy').length}
            </div>
            <div className="mt-2 text-xs text-base-content/45">Solved challenges</div>
          </div>

          <div className="p-5 rounded-2xl bg-base-100 border border-amber-500/20 hover:border-amber-500/40 transition-colors">
            <div className="text-xs uppercase font-semibold tracking-wider text-amber-400">Medium</div>
            <div className="mt-2 text-3xl font-extrabold font-mono text-amber-400">
              {solvedProblems.filter(p => p.difficulty?.toLowerCase() === 'medium').length}
            </div>
            <div className="mt-2 text-xs text-base-content/45">Solved challenges</div>
          </div>

          <div className="p-5 rounded-2xl bg-base-100 border border-rose-500/20 hover:border-rose-500/40 transition-colors">
            <div className="text-xs uppercase font-semibold tracking-wider text-rose-400">Hard</div>
            <div className="mt-2 text-3xl font-extrabold font-mono text-rose-400">
              {solvedProblems.filter(p => p.difficulty?.toLowerCase() === 'hard').length}
            </div>
            <div className="mt-2 text-xs text-base-content/45">Solved challenges</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap gap-3">
            <select
              className="select select-sm sm:select-md bg-base-100 border-base-300 focus:border-primary focus:outline-none rounded-xl"
              value={filters.status}
              onChange={(e) => setFilters({...filters, status: e.target.value})}
            >
              <option value="all">All Status</option>
              <option value="solved">Solved</option>
            </select>

            <select
              className="select select-sm sm:select-md bg-base-100 border-base-300 focus:border-primary focus:outline-none rounded-xl"
              value={filters.difficulty}
              onChange={(e) => setFilters({...filters, difficulty: e.target.value})}
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            <select
              className="select select-sm sm:select-md bg-base-100 border-base-300 focus:border-primary focus:outline-none rounded-xl"
              value={filters.tag}
              onChange={(e) => setFilters({...filters, tag: e.target.value})}
            >
              <option value="all">All Tags</option>
              <option value="array">Array</option>
              <option value="linkedList">Linked List</option>
              <option value="graph">Graph</option>
              <option value="dp">DP</option>
            </select>
          </div>

          <span className="text-xs font-mono text-base-content/50 px-2.5 py-1 rounded-lg bg-base-100 border border-base-300">
            {filteredProblems.length} {filteredProblems.length === 1 ? 'problem' : 'problems'}
          </span>
        </div>

        {/* Problems List */}
        <div className="rounded-2xl bg-base-100 border border-base-300 overflow-hidden">
          <div className="hidden sm:grid grid-cols-12 gap-4 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-base-content/45 bg-base-200/50 border-b border-base-300">
            <div className="col-span-1">Status</div>
            <div className="col-span-6">Title</div>
            <div className="col-span-3">Topic</div>
            <div className="col-span-2 text-right">Difficulty</div>
          </div>

          {filteredProblems.length === 0 ? (
            <div className="px-6 py-14 text-center text-sm text-base-content/50">
              No problems match your current filters.
            </div>
          ) : (
            <div className="divide-y divide-base-300/70">
              {filteredProblems.map(problem => {
                const isSolved = solvedProblems.some(sp => sp._id === problem._id);
                return (
                  <div
                    key={problem._id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center px-5 py-4 hover:bg-base-200/60 transition-colors"
                  >
                    <div className="hidden sm:flex col-span-1 items-center">
                      {isSolved ? (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30" title="Solved">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </span>
                      ) : (
                        <span className="inline-block h-5 w-5 rounded-full border border-base-300" />
                      )}
                    </div>

                    <div className="sm:col-span-6 flex items-center gap-2.5 min-w-0">
                      {isSolved && (
                        <span className="sm:hidden inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </span>
                      )}
                      <NavLink
                        to={`/problem/${problem._id}`}
                        className="font-medium text-base-content hover:text-primary transition-colors truncate"
                      >
                        {problem.title}
                      </NavLink>
                    </div>

                    <div className="sm:col-span-3 flex items-center">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-base-200 text-base-content/75 border border-base-300">
                        {problem.tags}
                      </span>
                    </div>

                    <div className="sm:col-span-2 flex sm:justify-end items-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${getDifficultyBadgeColor(problem.difficulty)}`}>
                        {problem.difficulty}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

const getDifficultyBadgeColor = (difficulty) => {
  switch ((difficulty || '').toLowerCase()) {
    case 'easy': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25';
    case 'medium': return 'bg-amber-500/10 text-amber-400 border-amber-500/25';
    case 'hard': return 'bg-rose-500/10 text-rose-400 border-rose-500/25';
    default: return 'bg-base-200 text-base-content/60 border-base-300';
  }
};

export default Homepage;
