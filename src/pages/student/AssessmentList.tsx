import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Play } from 'lucide-react';

const mockAssessments = [
  { id: 1, title: 'Advanced React patterns', tech: 'React', questions: 20, timeLimit: 45, difficulty: 'Hard' },
  { id: 2, title: 'Core Java Fundamentals', tech: 'Java', questions: 30, timeLimit: 60, difficulty: 'Medium' },
  { id: 3, title: 'JavaScript ES6+', tech: 'JavaScript', questions: 15, timeLimit: 30, difficulty: 'Easy' },
];

const AssessmentList = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Available Assessments</h1>
        <p className="text-slate-500 font-medium">Test your skills and improve your ranking</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockAssessments.map((assessment) => (
          <div key={assessment.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full overflow-hidden">
            <div className="p-6 flex-grow">
              <div className="flex justify-between items-center mb-4">
                <span className="px-3 py-1 bg-primary-100 text-primary-700 text-xs font-bold rounded-full">
                  {assessment.tech}
                </span>
                <span className={`px-3 py-1 text-xs font-bold rounded-full border ${
                  assessment.difficulty === 'Hard' ? 'border-red-200 text-red-600 bg-red-50' :
                  assessment.difficulty === 'Medium' ? 'border-amber-200 text-amber-600 bg-amber-50' :
                  'border-emerald-200 text-emerald-600 bg-emerald-50'
                }`}>
                  {assessment.difficulty}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">{assessment.title}</h2>
              <p className="text-sm font-medium text-slate-500">
                {assessment.questions} Questions • {assessment.timeLimit} Minutes
              </p>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 mt-auto">
              <button
                onClick={() => navigate(`/student/assessments/${assessment.id}`)}
                className="w-full btn-primary flex justify-center items-center gap-2"
              >
                <Play size={18} fill="currentColor" />
                Start Assessment
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AssessmentList;
