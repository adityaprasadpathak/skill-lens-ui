import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { useAuthStore } from '../../store/useAuthStore';
import { AppDataGrid } from '../../components/common/AppDataGrid';
import type { AppDataGridColumn } from '../../components/common/AppDataGrid';
import { Loader2, AlertCircle } from 'lucide-react';

const InstructorStudents = () => {
  const { user } = useAuthStore();
  const orgId = user?.organization?.id || 1;

  const { data: students, isLoading, error } = useQuery({
    queryKey: ['students', 'org', orgId],
    queryFn: async () => {
      const response = await api.get(`/users/org/${orgId}/students`);
      const data = response.data;
      return typeof data === 'string' ? JSON.parse(data) : data;
    }
  });

  const columns: AppDataGridColumn[] = [
    { 
      field: 'name', 
      headerName: 'Student Name', 
      flex: 1, 
      minWidth: 250,
      renderCell: (params) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-sm shrink-0">
            {params.value?.charAt(0) || 'S'}
          </div>
          <span className="font-bold text-slate-900">{params.value}</span>
        </div>
      )
    },
    { field: 'email', headerName: 'Email Address', flex: 1, minWidth: 200 },
    { 
      field: 'overallScore', 
      headerName: 'Overall Score', 
      width: 150,
      renderCell: (params) => (
        <span className={`font-bold ${params.value >= 70 ? 'text-emerald-600' : 'text-amber-600'}`}>
          {params.value ? `${params.value}%` : 'N/A'}
        </span>
      )
    },
    { field: 'ranking', headerName: 'Global Ranking', width: 150 }
  ];

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary-600" size={48} /></div>;
  if (error) return <div className="p-6 bg-red-50 text-red-600 font-bold rounded-xl flex items-center gap-3"><AlertCircle /> Error loading students.</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">My Students</h1>
        <p className="text-slate-500 font-medium">View and track the progress of students associated with your classes.</p>
      </div>

      <AppDataGrid rows={students || []} columns={columns} height={600} />
    </div>
  );
};

export default InstructorStudents;
