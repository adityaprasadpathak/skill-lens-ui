import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { AppDataGrid } from '../../components/common/AppDataGrid';
import type { AppDataGridColumn } from '../../components/common/AppDataGrid';
import { FileText, Search, Loader2, AlertCircle } from 'lucide-react';

const TECHNOLOGIES = ['All', 'Java', 'Python', 'React', 'Angular', 'AWS'];
const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];

const StudentAssessments = () => {
  const navigate = useNavigate();
  const [techFilter, setTechFilter] = useState('All');
  const [topicFilter, setTopicFilter] = useState('');
  const [diffFilter, setDiffFilter] = useState('All');

  const { data: assessments, isLoading, error, refetch } = useQuery({
    queryKey: ['assessments', techFilter, topicFilter, diffFilter],
    queryFn: async () => {
      let url = '/assessments?page=0&size=50';
      if (techFilter !== 'All') url += `&technology=${techFilter}`;
      if (diffFilter !== 'All') url += `&difficulty=${diffFilter}`;
      if (topicFilter) url += `&topic=${topicFilter}`;
      
      const response = await api.get(url);
      const data = response.data;
      const parsedData = typeof data === 'string' ? JSON.parse(data) : data;
      return Array.isArray(parsedData) ? parsedData : (parsedData.content || []);
    }
  });

  const handleSearch = () => refetch();

  const columns: AppDataGridColumn[] = [
    { field: 'name', headerName: 'Assessment Name', flex: 1, minWidth: 200 },
    { field: 'technology', headerName: 'Technology', width: 130 },
    { field: 'totalQuestions', headerName: 'Questions', width: 120 },
    { 
      field: 'passingScore', 
      headerName: 'Passing Score', 
      width: 140,
      valueFormatter: (value: any) => `${value}%`
    },
    { 
      field: 'createdBy', 
      headerName: 'Instructor', 
      width: 180,
      renderCell: (params) => params.row.createdBy?.name || 'Unknown'
    },
    { field: 'durationMinutes', headerName: 'Duration', width: 120, valueFormatter: (value: any) => `${value}m` },
    {
      field: 'actions',
      headerName: 'Action',
      width: 150,
      renderCell: (params) => (
        <button 
          onClick={() => navigate(`/student/assessments/${params.row.id}/start`)}
          className="px-4 py-1.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold rounded-lg shadow-sm transition-colors"
        >
          Take Test
        </button>
      )
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <div className="p-3 bg-primary-100 text-primary-600 rounded-xl">
          <FileText size={32} />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Available Assessments</h1>
          <p className="text-slate-500 font-medium mt-1">Browse and filter assessments by technology, topic, and difficulty.</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-3">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Technology</label>
            <select 
              className="input-field py-2"
              value={techFilter} 
              onChange={(e) => setTechFilter(e.target.value)}
            >
              {TECHNOLOGIES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="md:col-span-4">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Topic (e.g. Streams)</label>
            <input 
              type="text"
              className="input-field py-2"
              value={topicFilter} 
              onChange={(e) => setTopicFilter(e.target.value)}
              placeholder="Topic..."
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Difficulty</label>
            <select 
              className="input-field py-2"
              value={diffFilter} 
              onChange={(e) => setDiffFilter(e.target.value)}
            >
              {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <button 
              onClick={handleSearch}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-300 text-slate-700 font-bold rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
            >
              <Search size={18} />
              Filter
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="animate-spin text-primary-600" size={40} />
        </div>
      ) : error ? (
        <div className="p-6 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-700">
          <AlertCircle size={24} />
          <span className="font-semibold">Failed to load assessments.</span>
        </div>
      ) : (
        <AppDataGrid rows={assessments || []} columns={columns} height={600} />
      )}
    </div>
  );
};

export default StudentAssessments;
