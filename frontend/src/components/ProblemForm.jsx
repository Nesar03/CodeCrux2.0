import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { LANGUAGES } from './problemFormUtils';

const problemSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  tags: z.enum(['array', 'linkedList', 'graph', 'dp']),
  visibleTestCases: z.array(z.object({
    input: z.string().min(1, 'Input is required'),
    output: z.string().min(1, 'Output is required'),
    explanation: z.string().min(1, 'Explanation is required'),
  })).min(1, 'Add at least one visible test case'),
  hiddenTestCases: z.array(z.object({
    input: z.string().min(1, 'Input is required'),
    output: z.string().min(1, 'Output is required'),
  })).min(1, 'Add at least one hidden test case'),
  startCode: z.array(z.object({
    language: z.string(),
    initialCode: z.string().min(1, 'Initial code is required'),
  })).length(3),
  referenceSolution: z.array(z.object({
    language: z.string(),
    completeCode: z.string().min(1, 'Reference solution is required'),
  })).length(3),
});

const FieldError = ({ error }) =>
  error ? <span className="text-error text-sm mt-1">{error.message}</span> : null;

function ProblemForm({ defaultValues, onSubmit, submitLabel, submitting }) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(problemSchema),
    defaultValues,
  });

  const visible = useFieldArray({ control, name: 'visibleTestCases' });
  const hidden = useFieldArray({ control, name: 'hiddenTestCases' });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Basic information */}
      <div className="rounded-2xl bg-base-100 border border-base-300 p-6 space-y-4">
        <h2 className="text-lg font-bold tracking-tight">Basic Information</h2>

        <div className="form-control flex flex-col gap-1.5">
          <label className="text-sm font-medium text-base-content/85">Title</label>
          <input
            {...register('title')}
            placeholder="Two Sum"
            className={`input input-bordered w-full bg-base-200/70 focus:outline-none focus:border-primary transition-colors ${errors.title ? 'border-error focus:border-error' : 'border-base-300'}`}
          />
          <FieldError error={errors.title} />
        </div>

        <div className="form-control flex flex-col gap-1.5">
          <label className="text-sm font-medium text-base-content/85">Description</label>
          <textarea
            {...register('description')}
            rows={6}
            placeholder="Describe the problem statement, constraints, and edge cases..."
            className={`textarea textarea-bordered w-full bg-base-200/70 focus:outline-none focus:border-primary transition-colors ${errors.description ? 'border-error focus:border-error' : 'border-base-300'}`}
          />
          <FieldError error={errors.description} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="form-control flex flex-col gap-1.5">
            <label className="text-sm font-medium text-base-content/85">Difficulty</label>
            <select
              {...register('difficulty')}
              className="select select-bordered w-full bg-base-200/70 border-base-300 focus:outline-none focus:border-primary"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <div className="form-control flex flex-col gap-1.5">
            <label className="text-sm font-medium text-base-content/85">Tag</label>
            <select
              {...register('tags')}
              className="select select-bordered w-full bg-base-200/70 border-base-300 focus:outline-none focus:border-primary"
            >
              <option value="array">Array</option>
              <option value="linkedList">Linked List</option>
              <option value="graph">Graph</option>
              <option value="dp">DP</option>
            </select>
          </div>
        </div>
      </div>

      {/* Visible test cases */}
      <div className="rounded-2xl bg-base-100 border border-base-300 p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold tracking-tight">Visible Test Cases</h2>
          <button
            type="button"
            className="btn btn-sm bg-primary/15 text-primary border border-primary/30 hover:bg-primary hover:text-base-200 font-semibold"
            onClick={() => visible.append({ input: '', output: '', explanation: '' })}
          >
            + Add Case
          </button>
        </div>
        <FieldError error={errors.visibleTestCases?.root || errors.visibleTestCases} />
        <div className="space-y-3">
          {visible.fields.map((field, index) => (
            <div key={field.id} className="bg-base-200/40 border border-base-300 rounded-xl p-4 space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">Case {index + 1}</span>
                <button
                  type="button"
                  className="btn btn-xs bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500 hover:text-white disabled:opacity-40"
                  disabled={visible.fields.length === 1}
                  onClick={() => visible.remove(index)}
                >
                  Remove
                </button>
              </div>
              <input
                {...register(`visibleTestCases.${index}.input`)}
                placeholder="Input"
                className="input input-bordered w-full bg-base-100 border-base-300 font-mono text-sm focus:outline-none focus:border-primary"
              />
              <FieldError error={errors.visibleTestCases?.[index]?.input} />
              <input
                {...register(`visibleTestCases.${index}.output`)}
                placeholder="Output"
                className="input input-bordered w-full bg-base-100 border-base-300 font-mono text-sm focus:outline-none focus:border-primary"
              />
              <FieldError error={errors.visibleTestCases?.[index]?.output} />
              <textarea
                {...register(`visibleTestCases.${index}.explanation`)}
                placeholder="Explanation"
                rows={2}
                className="textarea textarea-bordered w-full bg-base-100 border-base-300 text-sm focus:outline-none focus:border-primary"
              />
              <FieldError error={errors.visibleTestCases?.[index]?.explanation} />
            </div>
          ))}
        </div>
      </div>

      {/* Hidden test cases */}
      <div className="rounded-2xl bg-base-100 border border-base-300 p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold tracking-tight">Hidden Test Cases</h2>
          <button
            type="button"
            className="btn btn-sm bg-primary/15 text-primary border border-primary/30 hover:bg-primary hover:text-base-200 font-semibold"
            onClick={() => hidden.append({ input: '', output: '' })}
          >
            + Add Case
          </button>
        </div>
        <FieldError error={errors.hiddenTestCases?.root || errors.hiddenTestCases} />
        <div className="space-y-3">
          {hidden.fields.map((field, index) => (
            <div key={field.id} className="bg-base-200/40 border border-base-300 rounded-xl p-4 space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-base-content/60">Case {index + 1}</span>
                <button
                  type="button"
                  className="btn btn-xs bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500 hover:text-white disabled:opacity-40"
                  disabled={hidden.fields.length === 1}
                  onClick={() => hidden.remove(index)}
                >
                  Remove
                </button>
              </div>
              <input
                {...register(`hiddenTestCases.${index}.input`)}
                placeholder="Input"
                className="input input-bordered w-full bg-base-100 border-base-300 font-mono text-sm focus:outline-none focus:border-primary"
              />
              <FieldError error={errors.hiddenTestCases?.[index]?.input} />
              <input
                {...register(`hiddenTestCases.${index}.output`)}
                placeholder="Output"
                className="input input-bordered w-full bg-base-100 border-base-300 font-mono text-sm focus:outline-none focus:border-primary"
              />
              <FieldError error={errors.hiddenTestCases?.[index]?.output} />
            </div>
          ))}
        </div>
      </div>

      {/* Code templates */}
      <div className="rounded-2xl bg-base-100 border border-base-300 p-6 space-y-5">
        <h2 className="text-lg font-bold tracking-tight">Code Templates</h2>
        {LANGUAGES.map((language, index) => (
          <div key={language} className="bg-base-200/40 border border-base-300 rounded-xl p-4 space-y-3">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-mono font-semibold bg-primary/10 text-primary border border-primary/25">
              {language}
            </span>

            <div>
              <input type="hidden" {...register(`startCode.${index}.language`)} value={language} />
              <label className="block text-xs font-medium text-base-content/65 mb-1.5">Initial Code</label>
              <textarea
                {...register(`startCode.${index}.initialCode`)}
                rows={6}
                className="textarea textarea-bordered w-full bg-[#0d1016] border-base-300 font-mono text-sm focus:outline-none focus:border-primary"
              />
              <FieldError error={errors.startCode?.[index]?.initialCode} />
            </div>

            <div>
              <input type="hidden" {...register(`referenceSolution.${index}.language`)} value={language} />
              <label className="block text-xs font-medium text-base-content/65 mb-1.5">
                Reference Solution (must pass all visible test cases)
              </label>
              <textarea
                {...register(`referenceSolution.${index}.completeCode`)}
                rows={6}
                className="textarea textarea-bordered w-full bg-[#0d1016] border-base-300 font-mono text-sm focus:outline-none focus:border-primary"
              />
              <FieldError error={errors.referenceSolution?.[index]?.completeCode} />
            </div>
          </div>
        ))}
      </div>

      <button type="submit" className="btn btn-primary w-full font-semibold tracking-wide" disabled={submitting}>
        {submitting ? <span className="loading loading-spinner loading-sm"></span> : submitLabel}
      </button>
    </form>
  );
}

export default ProblemForm;
