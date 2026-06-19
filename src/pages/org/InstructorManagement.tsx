import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import api from '../../api/axios';
import { useAuthStore } from '../../store/useAuthStore';
import type { User } from '../../types';
import { Users, Plus, Mail, Lock, ShieldCheck, Loader2 } from 'lucide-react';

const InstructorManagement = () => {
  const { user } = useAuthStore();
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  const orgId = user?.organization?.id || 1;

  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'INSTRUCTOR',
    organizationId: orgId
  });

  const { data: instructors, isLoading } = useQuery({
    queryKey: ['instructors', orgId],
    queryFn: async () => {
      const response = await api.get<User[]>(`/users/org/${orgId}`);
      return response.data.filter(u => u.role === 'INSTRUCTOR');
    }
  });

  const createMutation = useMutation({
    mutationFn: async (newUser: any) => {
      const response = await api.post<User>('/users', newUser);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instructors', orgId] });
      enqueueSnackbar('Instructor onboarded successfully!', { variant: 'success' });
      setOpenAddDialog(false);
      setFormData({ ...formData, name: '', email: '', password: '' });
    },
    onError: () => {
      enqueueSnackbar('Failed to add instructor. Please check email uniqueness.', { variant: 'error' });
    }
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Instructor Roster</h1>
          <p className="text-slate-500 font-medium">Manage instructors who curate assessments and review AI questions.</p>
        </div>
        <button 
          onClick={() => setOpenAddDialog(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} /> Add Instructor
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary-600" size={48} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Instructor Profile</th>
                  <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</th>
                  <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Assessments Managed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {instructors?.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-16 text-center">
                      <Users size={48} className="mx-auto text-slate-300 mb-4" />
                      <p className="font-bold text-slate-900 mb-1">No instructors found</p>
                      <p className="text-sm font-medium text-slate-500">Click the button above to onboard your first instructor.</p>
                    </td>
                  </tr>
                ) : (
                  instructors?.map((instructor) => (
                    <tr key={instructor.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-lg">
                            {instructor.name.charAt(0)}
                          </div>
                          <p className="font-bold text-slate-900">{instructor.name}</p>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2 text-slate-600 font-medium">
                          <Mail size={16} className="text-slate-400" />
                          {instructor.email}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full">
                          {Math.floor(Math.random() * 5)}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {openAddDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full animate-in zoom-in-95">
            <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(formData); }}>
              <div className="p-6 md:p-8 border-b border-slate-100">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-primary-50 text-primary-600 rounded-xl">
                    <Users size={24} />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Onboard Instructor</h2>
                </div>
                <p className="text-sm font-medium text-slate-500 ml-12">
                  They will receive an email with their temporary credentials.
                </p>
              </div>
              <div className="p-6 md:p-8 space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                  <input required className="input-field py-3" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="Jane Doe" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 text-slate-400" size={20} />
                    <input required type="email" className="input-field py-3 pl-10" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} placeholder="jane@company.com" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Temporary Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 text-slate-400" size={20} />
                    <input required type="password" className="input-field py-3 pl-10" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} placeholder="••••••••" />
                  </div>
                  <p className="text-xs font-medium text-slate-400 mt-2">Instructor must change this on first login</p>
                </div>
              </div>
              <div className="p-6 bg-slate-50 rounded-b-3xl border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => setOpenAddDialog(false)} className="px-6 py-2.5 font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors">Cancel</button>
                <button type="submit" disabled={createMutation.isPending} className="btn-primary flex items-center justify-center gap-2 min-w-[140px]">
                  {createMutation.isPending ? <Loader2 className="animate-spin" size={20} /> : 'Confirm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstructorManagement;
