import { useState, useEffect, useRef, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import Editor from '@monaco-editor/react';
import { useParams, NavLink } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import axiosClient, { getErrorMessage } from "../utils/axiosClient"
import SubmissionHistory from "../components/SubmissionHistory"
import ChatAi from '../components/ChatAi';
import Editorial from '../components/Editorial';

const langMap = {
        cpp: 'C++',
        java: 'Java',
        javascript: 'JavaScript'
};

const getStarterCode = (problem, lang) => {
  if (!problem?.startCode || !Array.isArray(problem.startCode)) return '';
  const target = (langMap[lang] || lang).toLowerCase();
  const found = problem.startCode.find((sc) => {
    const l = (sc.language || '').trim().toLowerCase();
    return l === target || l === lang.toLowerCase() || (lang === 'cpp' && (l === 'c++' || l === 'cpp'));
  });
  return found?.initialCode ?? '';
};

const ProblemPage = () => {
  const [problem, setProblem] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  // const [code, setCode] = useState('');
  const [codeByLang, setCodeByLang] = useState({ javascript: '', java: '', cpp: '' });
  const [loading, setLoading] = useState(false);
  const [problemLoading, setProblemLoading] = useState(true);
const [loadError, setLoadError] = useState(null);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [activeLeftTab, setActiveLeftTab] = useState('description');
  const [activeRightTab, setActiveRightTab] = useState('code');
  const editorRef = useRef(null);
  let {problemId}  = useParams();

  const code = codeByLang[selectedLanguage] ?? '';

  

  const { handleSubmit } = useForm();

 const fetchProblem = useCallback(async () => {
  setProblemLoading(true);
  setLoadError(null);
  setProblem(null);                 // don't show the previous problem while loading a new one
  try {
    const response = await axiosClient.get(`/problem/problemById/${problemId}`);
    setProblem(response.data);
    setCodeByLang({
      javascript: getStarterCode(response.data, 'javascript'),
      java: getStarterCode(response.data, 'java'),
      cpp: getStarterCode(response.data, 'cpp'),
    });
  } catch (error) {
    console.error('Error fetching problem:', error);
    const status = error.response?.status;
    setLoadError({
      status,
      message:
        status === 404 ? 'This problem does not exist.' :
        status === 400 ? 'The problem link is invalid.' :
        !error.response ? 'Network error. Check your connection and try again.' :
        getErrorMessage(error, 'Failed to load the problem.'),
    });
  } finally {
    setProblemLoading(false);
  }
}, [problemId]);

useEffect(() => {
  fetchProblem();
}, [fetchProblem]);

  // Update code when language changes
  // useEffect(() => {
  //   if (problem) {
  //     setCode(getStarterCode(problem, selectedLanguage));
  //   }
  // }, [selectedLanguage, problem]);

  // const handleEditorChange = (value) => {
  //   setCode(value || '');
  // };

  const handleEditorChange = (value) => {
  // save what the user types into the buffer of the language currently selected
  setCodeByLang((prev) => ({ ...prev, [selectedLanguage]: value || '' }));
};

  const handleLanguageChange = (language) => {
    setSelectedLanguage(language);
  };

  const handleRun = async () => {
    setLoading(true);
    setRunResult(null);
    
    try {
      const response = await axiosClient.post(`/submission/run/${problemId}`, {
        code,
        language: selectedLanguage
      });

      setRunResult(response.data);
      setLoading(false);
      setActiveRightTab('testcase');
      
    } catch (error) {
      console.error('Error running code:', error);
      setRunResult({
        success: false,
        error: getErrorMessage(error, 'Internal server error')
      });
      setLoading(false);
      setActiveRightTab('testcase');
    }
  };

  const handleSubmitCode = async () => {
    setLoading(true);
    setSubmitResult(null);
    
    try {
        const response = await axiosClient.post(`/submission/submit/${problemId}`, {
        code:code,
        language: selectedLanguage
      });

       setSubmitResult(response.data);
       setLoading(false);
       setActiveRightTab('result');
      
    } catch (error) {
      console.error('Error submitting code:', error);
      setSubmitResult({
        accepted: false,
        error: getErrorMessage(error, 'Submission failed'),
        passedTestCases: 0,
        totalTestCases: 0
      });
      setLoading(false);
      setActiveRightTab('result');
    }
  };

  const getLanguageForMonaco = (lang) => {
    switch (lang) {
      case 'javascript': return 'javascript';
      case 'java': return 'java';
      case 'cpp': return 'cpp';
      default: return 'javascript';
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (String(difficulty || '').toLowerCase()) {
      case 'easy': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25';
      case 'medium': return 'bg-amber-500/10 text-amber-400 border-amber-500/25';
      case 'hard': return 'bg-rose-500/10 text-rose-400 border-rose-500/25';
      default: return 'bg-base-200 text-base-content/60 border-base-300';
    }
  };

  if (problemLoading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen gap-3 bg-base-200 text-base-content">
        <span className="loading loading-spinner loading-lg text-primary"></span>
        <span className="text-sm text-base-content/50">Loading problem...</span>
      </div>
    );
  }

  if (loadError || !problem) {
    const canRetry = !loadError?.status || loadError.status >= 500;
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-base-200 text-base-content">
        <div className="max-w-md w-full rounded-2xl bg-base-100 border border-base-300 p-8 text-center">
          <h2 className="text-xl font-bold mb-2">Couldn't load this problem</h2>
          <p className="text-sm text-base-content/60 mb-6">{loadError?.message || 'Something went wrong.'}</p>
          <div className="flex justify-center gap-3">
            {canRetry && (
              <button className="btn btn-primary btn-sm" onClick={fetchProblem}>Retry</button>
            )}
            <NavLink to="/" className="btn btn-ghost btn-sm border border-base-300">Back to problems</NavLink>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-base-200 text-base-content">
      {/* Top Navigation Bar */}
      <nav className="bg-base-100 border-b border-base-300 px-4 h-12 flex items-center justify-between select-none flex-none">
        <div className="flex items-center gap-3 min-w-0">
          <NavLink
            to="/"
            className="btn btn-ghost btn-xs sm:btn-sm gap-1.5 normal-case font-medium text-base-content/75 hover:text-primary hover:bg-base-200"
            title="Back to All Problems (Home)"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Problems</span>
          </NavLink>
          <span className="h-4 w-px bg-base-300" />
          <NavLink to="/" className="flex items-center gap-2 text-sm font-extrabold tracking-tight shrink-0 hover:opacity-90">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-primary/15 border border-primary/30 text-primary font-mono text-[10px]">
              &lt;/&gt;
            </span>
            <span>
              Code<span className="text-primary">Crux</span>
            </span>
          </NavLink>
          {problem && (
            <>
              <span className="h-4 w-px bg-base-300 hidden md:inline-block" />
              <span className="text-sm font-medium text-base-content/70 hidden md:inline truncate max-w-md">
                {problem.title}
              </span>
            </>
          )}
        </div>
      </nav>

      {/* Main Split Panels */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Panel */}
        <div className="w-1/2 flex flex-col bg-base-100 border-r border-base-300 min-h-0">
          {/* Left Tabs */}
          <div className="flex items-center gap-1 bg-base-100 border-b border-base-300 px-3 overflow-x-auto flex-none">
            {[
              { id: 'description', label: 'Description' },
              { id: 'editorial', label: 'Editorial' },
              { id: 'solutions', label: 'Solutions' },
              { id: 'submissions', label: 'Submissions' },
              { id: 'chatAI', label: 'ChatAI' },
            ].map((t) => (
              <button
                key={t.id}
                className={`px-3 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  activeLeftTab === t.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-base-content/55 hover:text-base-content'
                }`}
                onClick={() => setActiveLeftTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Left Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {problem && (
              <>
                {activeLeftTab === 'description' && (
                  <div>
                    <div className="flex flex-wrap items-center gap-3 mb-5">
                      <h1 className="text-2xl font-bold tracking-tight">{problem.title}</h1>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getDifficultyColor(problem.difficulty)}`}>
                        {String(problem.difficulty || '').charAt(0).toUpperCase() + String(problem.difficulty || '').slice(1)}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-base-200 text-base-content/75 border border-base-300">
                        {problem.tags}
                      </span>
                    </div>

                    <div className="max-w-none">
                      <div className="whitespace-pre-wrap text-sm leading-7 text-base-content/85">
                        {problem.description}
                      </div>
                    </div>

                    <div className="mt-8">
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-base-content/55 mb-4">Examples</h3>
                      <div className="space-y-3.5">
                        {problem.visibleTestCases.map((example, index) => (
                          <div key={index} className="bg-base-200/70 border border-base-300 p-4 rounded-xl">
                            <h4 className="text-xs font-semibold uppercase tracking-wider text-primary mb-2.5">
                              Example {index + 1}
                            </h4>
                            <div className="space-y-1.5 text-sm font-mono">
                              <div className="text-base-content/85">
                                <span className="text-base-content/50 font-semibold">Input: </span>
                                {example.input}
                              </div>
                              <div className="text-base-content/85">
                                <span className="text-base-content/50 font-semibold">Output: </span>
                                <span className="text-emerald-400">{example.output}</span>
                              </div>
                              <div className="text-base-content/70 font-sans text-xs pt-1 leading-relaxed">
                                <span className="font-semibold text-base-content/55">Explanation: </span>
                                {example.explanation}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeLeftTab === 'editorial' && (
                  <div>
                    <h2 className="text-lg font-bold mb-4">Video Editorial</h2>
                    <Editorial secureUrl={problem.secureUrl} thumbnailUrl={problem.thumbnailUrl} duration={problem.duration} />
                  </div>
                )}

                {activeLeftTab === 'solutions' && (
                  <div>
                    <h2 className="text-lg font-bold mb-4">Reference Solutions</h2>
                    <div className="space-y-4">
                      {problem.referenceSolution?.map((solution, index) => (
                        <div key={index} className="border border-base-300 rounded-xl overflow-hidden bg-base-200/40">
                          <div className="bg-base-200 px-4 py-2.5 border-b border-base-300 flex items-center justify-between">
                            <h3 className="text-sm font-semibold">{problem?.title}</h3>
                            <span className="px-2 py-0.5 rounded text-xs font-mono bg-primary/10 text-primary border border-primary/25">
                              {solution?.language}
                            </span>
                          </div>
                          <div className="p-4">
                            <pre className="bg-[#0d1016] border border-base-300/70 p-4 rounded-lg text-sm font-mono overflow-x-auto text-base-content/90">
                              <code>{solution?.completeCode}</code>
                            </pre>
                          </div>
                        </div>
                      )) || (
                        <div className="rounded-xl bg-base-200/60 border border-base-300 p-6 text-center text-sm text-base-content/55">
                          Solutions will be available after you solve the problem.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeLeftTab === 'submissions' && (
                  <div>
                    <h2 className="text-lg font-bold mb-4">My Submissions</h2>
                    <SubmissionHistory problemId={problemId} />
                  </div>
                )}

                <div className={activeLeftTab === 'chatAI' ? '' : 'hidden'}>
                  <h2 className="text-lg font-bold mb-4">AI Tutor</h2>
                  <ChatAi key={problem._id} problem={problem} />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-1/2 flex flex-col bg-base-100 min-h-0 overflow-hidden">
          {/* Right Tabs */}
          <div className="flex items-center gap-1 bg-base-100 border-b border-base-300 px-3 flex-none">
            {[
              { id: 'code', label: 'Code' },
              { id: 'testcase', label: 'Testcase' },
              { id: 'result', label: 'Result' },
            ].map((t) => (
              <button
                key={t.id}
                className={`px-3 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  activeRightTab === t.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-base-content/55 hover:text-base-content'
                }`}
                onClick={() => setActiveRightTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Right Content */}
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {activeRightTab === 'code' && (
              <div className="flex-1 flex flex-col min-h-0">
                {/* Language Selector */}
                <div className="flex justify-between items-center px-4 py-2.5 border-b border-base-300 bg-base-200/40 flex-none">
                  <div className="inline-flex items-center gap-1 bg-base-200 p-1 rounded-lg border border-base-300">
                    {['javascript', 'java', 'cpp'].map((lang) => (
                      <button
                        key={lang}
                        className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                          selectedLanguage === lang
                            ? 'bg-primary/15 text-primary border border-primary/30'
                            : 'text-base-content/60 hover:text-base-content border border-transparent'
                        }`}
                        onClick={() => handleLanguageChange(lang)}
                      >
                        {lang === 'cpp' ? 'C++' : lang === 'javascript' ? 'JavaScript' : 'Java'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Monaco Editor */}
                <div className="flex-1 min-h-0">
                  <Editor
                    height="100%"
                    language={getLanguageForMonaco(selectedLanguage)}
                    value={code}
                    onChange={handleEditorChange}
                    theme="vs-dark"
                    options={{
                      fontSize: 14,
                      fontFamily: "'JetBrains Mono', monospace",
                      minimap: { enabled: false },
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      tabSize: 2,
                      insertSpaces: true,
                      wordWrap: 'on',
                      lineNumbers: 'on',
                      glyphMargin: false,
                      folding: true,
                      lineDecorationsWidth: 10,
                      lineNumbersMinChars: 3,
                      renderLineHighlight: 'line',
                      selectOnLineNumbers: true,
                      roundedSelection: false,
                      readOnly: false,
                      cursorStyle: 'line',
                      mouseWheelZoom: true,
                    }}
                  />
                </div>

                {/* Action Buttons */}
                <div className="px-4 py-2.5 border-t border-base-300 bg-base-200/40 flex justify-between items-center flex-none">
                  <button
                    className="btn btn-ghost btn-sm text-base-content/65 hover:text-base-content"
                    onClick={() => setActiveRightTab('testcase')}
                  >
                    Console
                  </button>
                  <div className="flex gap-2">
                    <button
                      className="btn btn-sm bg-base-200 border border-base-300 text-base-content hover:border-primary/50 hover:text-primary"
                      onClick={handleRun}
                      disabled={loading}
                    >
                      {loading && <span className="loading loading-spinner loading-xs"></span>}
                      Run
                    </button>
                    <button
                      className="btn btn-primary btn-sm font-semibold"
                      onClick={handleSubmitCode}
                      disabled={loading}
                    >
                      {loading && <span className="loading loading-spinner loading-xs"></span>}
                      Submit
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeRightTab === 'testcase' && (
              <div className="flex-1 p-5 overflow-y-auto">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-base-content/55 mb-4">Test Results</h3>
                {runResult ? (
                  <div className={`rounded-xl border p-4 mb-4 ${
                    runResult.success
                      ? 'bg-emerald-500/8 border-emerald-500/30'
                      : 'bg-rose-500/8 border-rose-500/30'
                  }`}>
                    {runResult.success ? (
                      <div>
                        <h4 className="font-bold text-emerald-400">All test cases passed</h4>
                        <div className="flex flex-wrap gap-2 mt-3">
                          <span className="px-2.5 py-1 rounded-md text-xs font-mono bg-base-100/80 border border-base-300 text-base-content/80">
                            Runtime: {runResult.runtime + " sec"}
                          </span>
                          <span className="px-2.5 py-1 rounded-md text-xs font-mono bg-base-100/80 border border-base-300 text-base-content/80">
                            Memory: {runResult.memory + " KB"}
                          </span>
                        </div>

                        <div className="mt-4 space-y-2.5">
                          {runResult.testCases.map((tc, i) => (
                            <div key={i} className="bg-base-100/90 border border-base-300 p-3.5 rounded-lg text-xs font-mono space-y-1">
                              <div className="flex items-center justify-between mb-1.5">
                                <span className="text-base-content/50 font-sans font-semibold">Case {i + 1}</span>
                                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 font-sans font-semibold">
                                  Passed
                                </span>
                              </div>
                              <div><span className="text-base-content/50">Input: </span>{tc.stdin}</div>
                              <div><span className="text-base-content/50">Expected: </span>{tc.expected_output}</div>
                              <div><span className="text-base-content/50">Output: </span><span className="text-emerald-400">{tc.stdout}</span></div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <h4 className="font-bold text-rose-400">Error</h4>
                        {runResult.error && (
                          <p className="text-sm mt-2 font-mono text-rose-300 bg-base-100/70 border border-rose-500/20 rounded-lg p-3">
                            {runResult.error}
                          </p>
                        )}
                        {Array.isArray(runResult.testCases) && runResult.testCases.length > 0 && (
                          <div className="mt-4 space-y-2.5">
                            {runResult.testCases.map((tc, i) => (
                              <div key={i} className="bg-base-100/90 border border-base-300 p-3.5 rounded-lg text-xs font-mono space-y-1">
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-base-content/50 font-sans font-semibold">Case {i + 1}</span>
                                  <span className={`px-2 py-0.5 rounded-full border font-sans font-semibold ${
                                    tc.status_id == 3
                                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25'
                                      : 'bg-rose-500/15 text-rose-400 border-rose-500/25'
                                  }`}>
                                    {tc.status_id == 3 ? 'Passed' : 'Failed'}
                                  </span>
                                </div>
                                <div><span className="text-base-content/50">Input: </span>{tc.stdin}</div>
                                <div><span className="text-base-content/50">Expected: </span>{tc.expected_output}</div>
                                <div><span className="text-base-content/50">Output: </span><span className={tc.status_id == 3 ? 'text-emerald-400' : 'text-rose-400'}>{tc.stdout}</span></div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl bg-base-200/50 border border-base-300 p-8 text-center text-sm text-base-content/50">
                    Click <span className="text-base-content/80 font-medium">Run</span> to test your code with the example test cases.
                  </div>
                )}
              </div>
            )}

            {activeRightTab === 'result' && (
              <div className="flex-1 p-5 overflow-y-auto">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-base-content/55 mb-4">Submission Result</h3>
                {submitResult ? (
                  <div className={`rounded-xl border p-5 ${
                    submitResult.accepted
                      ? 'bg-emerald-500/8 border-emerald-500/30'
                      : 'bg-rose-500/8 border-rose-500/30'
                  }`}>
                    {submitResult.accepted ? (
                      <div>
                        <h4 className="font-bold text-xl text-emerald-400">Accepted</h4>
                        <div className="grid grid-cols-3 gap-3 mt-4">
                          <div className="bg-base-100/85 border border-base-300 rounded-lg p-3">
                            <div className="text-xs text-base-content/50">Test Cases</div>
                            <div className="font-mono font-semibold text-base-content mt-0.5">
                              {submitResult.passedTestCases}/{submitResult.totalTestCases}
                            </div>
                          </div>
                          <div className="bg-base-100/85 border border-base-300 rounded-lg p-3">
                            <div className="text-xs text-base-content/50">Runtime</div>
                            <div className="font-mono font-semibold text-base-content mt-0.5">
                              {submitResult.runtime + " sec"}
                            </div>
                          </div>
                          <div className="bg-base-100/85 border border-base-300 rounded-lg p-3">
                            <div className="text-xs text-base-content/50">Memory</div>
                            <div className="font-mono font-semibold text-base-content mt-0.5">
                              {submitResult.memory + " KB"}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <h4 className="font-bold text-xl text-rose-400">{submitResult.error}</h4>
                        <div className="mt-4 inline-block bg-base-100/85 border border-base-300 rounded-lg px-4 py-2.5">
                          <div className="text-xs text-base-content/50">Test Cases Passed</div>
                          <div className="font-mono font-semibold text-base-content mt-0.5">
                            {submitResult.passedTestCases}/{submitResult.totalTestCases}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl bg-base-200/50 border border-base-300 p-8 text-center text-sm text-base-content/50">
                    Click <span className="text-primary font-medium">Submit</span> to evaluate your solution against hidden test cases.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemPage;
