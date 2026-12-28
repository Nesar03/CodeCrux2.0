import { Plus, Edit, Trash2, Video, UserPlus, ArrowLeft } from 'lucide-react';
import { NavLink } from 'react-router';

function Admin() {

  const adminOptions = [
    {
      id: 'create',
      title: 'Create Problem',
      description: 'Add a new coding problem to the platform',
      icon: Plus,
      color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500 hover:text-base-200',
      bgColor: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400',
      cardHover: 'hover:border-emerald-500/40',
      route: '/admin/create'
    },
    {
      id: 'update',
      title: 'Update Problem',
      description: 'Edit existing problems and their details',
      icon: Edit,
      color: 'bg-amber-500/15 text-amber-400 border-amber-500/30 hover:bg-amber-500 hover:text-base-200',
      bgColor: 'bg-amber-500/10 border-amber-500/25 text-amber-400',
      cardHover: 'hover:border-amber-500/40',
      route: '/admin/update'
    },
    {
      id: 'delete',
      title: 'Delete Problem',
      description: 'Remove problems from the platform',
      icon: Trash2,
      color: 'bg-rose-500/15 text-rose-400 border-rose-500/30 hover:bg-rose-500 hover:text-white',
      bgColor: 'bg-rose-500/10 border-rose-500/25 text-rose-400',
      cardHover: 'hover:border-rose-500/40',
      route: '/admin/delete'
    },
    {
      id: 'video',
      title: 'Video Problem',
      description: 'Upload And Delete Videos',
      icon: Video,
      color: 'bg-teal-500/15 text-teal-400 border-teal-500/30 hover:bg-teal-500 hover:text-base-200',
      bgColor: 'bg-teal-500/10 border-teal-500/25 text-teal-400',
      cardHover: 'hover:border-teal-500/40',
      route: '/admin/video'
    },
    {
      id: 'register-admin',
      title: 'Register Admin',
      description: 'Create and add a new administrator account',
      icon: UserPlus,
      color: 'bg-violet-500/15 text-violet-400 border-violet-500/30 hover:bg-violet-500 hover:text-white',
      bgColor: 'bg-violet-500/10 border-violet-500/25 text-violet-400',
      cardHover: 'hover:border-violet-500/40',
      route: '/admin/register'
    }
  ];

  return (
    <div className="min-h-screen bg-base-200 text-base-content">
      {/* Top Bar */}
      <nav className="sticky top-0 z-30 bg-base-100/80 backdrop-blur-md border-b border-base-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <NavLink to="/" className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight hover:opacity-90">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 border border-primary/30 text-primary font-mono text-sm">
              &lt;/&gt;
            </span>
            <span>
              Code<span className="text-primary">Crux</span>
            </span>
          </NavLink>
          <NavLink to="/" className="btn btn-sm btn-ghost border border-base-300 gap-1.5 text-base-content/75 hover:text-primary hover:border-primary/40">
            <ArrowLeft size={16} />
            Back to Home
          </NavLink>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-primary/10 text-primary border border-primary/25 mb-4">
            Administration
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
            Admin Panel
          </h1>
          <p className="text-base-content/55 text-base max-w-lg mx-auto">
            Manage coding problems, solution videos, and administrator accounts on your platform
          </p>
        </div>

        {/* Admin Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {adminOptions.map((option) => {
            const IconComponent = option.icon;
            return (
              <div
                key={option.id}
                className={`rounded-2xl bg-base-100 border border-base-300 ${option.cardHover} transition-all duration-200 hover:-translate-y-1 p-7 flex flex-col items-center text-center`}
              >
                {/* Icon */}
                <div className={`${option.bgColor} border p-4 rounded-2xl mb-5`}>
                  <IconComponent size={28} />
                </div>

                {/* Title */}
                <h2 className="text-lg font-bold mb-2">
                  {option.title}
                </h2>

                {/* Description */}
                <p className="text-sm text-base-content/55 mb-6 flex-1">
                  {option.description}
                </p>

                {/* Action Button */}
                <NavLink
                  to={option.route}
                  className={`btn btn-sm w-full border font-semibold transition-colors ${option.color}`}
                >
                  {option.title}
                </NavLink>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Admin;