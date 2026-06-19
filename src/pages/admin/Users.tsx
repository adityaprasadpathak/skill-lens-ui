import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import api from '../../api/axios';
import type { Organization, User, Role } from '../../types';
import { AppDataGrid } from '../../components/common/AppDataGrid';
import type { AppDataGridColumn } from '../../components/common/AppDataGrid';
import { User as UserIcon, Plus, Loader2, Search, Filter } from 'lucide-react';

const ROLES: Role[] = ['SUPER_ADMIN', 'ORG_ADMIN', 'INSTRUCTOR', 'STUDENT'];

const ManageUsers = () => {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  const [selectedOrgId, setSelectedOrgId] = useState<number | ''>('');
  const [openAddDialog, setOpenAddDialog] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'STUDENT' as Role,
    organizationId: '' as number | ''
  });

  const { data: organizations, isLoading: loadingOrgs } = useQuery({
    queryKey: ['organizations'],
    queryFn: async () => {
      const response = await api.get<Organization[]>('/organizations');
      return response.data;
    }
  });

  const { data: users, isLoading: loadingUsers } = useQuery({
    queryKey: ['users', selectedOrgId],
    queryFn: async () => {
      if (!selectedOrgId) return [];
      const response = await api.get<User[]>(`/users/org/${selectedOrgId}`);
      const data = response.data;
      return typeof data === 'string' ? JSON.parse(data) : data;
    },
    enabled: !!selectedOrgId
  });

  const createUserMutation = useMutation({
    mutationFn: async (newUser: any) => {
      const response = await api.post<User>('/users', newUser);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users', selectedOrgId] });
      enqueueSnackbar('User created successfully', { variant: 'success' });
      setOpenAddDialog(false);
      setFormData({ ...formData, name: '', email: '', password: '' });
    },
    onError: () => enqueueSnackbar('Failed to create user', { variant: 'error' })
  });

  const columns: AppDataGridColumn[] = [
    { 
      field: 'name', 
      headerName: 'User Info', 
      flex: 1, 
      minWidth: 250,
      renderCell: (params) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-lg shrink-0">
            {params.row.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-slate-900">{params.row.name}</p>
            <p className="text-xs font-medium text-slate-500">{params.row.email}</p>
          </div>
        </div>
      )
    },
    { 
      field: 'role', 
      headerName: 'Role', 
      width: 150,
      renderCell: (params) => {
        const role = params.value.replace('_', ' ');
        const colorClass = params.value === 'SUPER_ADMIN' ? 'bg-red-50 text-red-700 border-red-200' :
                           params.value === 'ORG_ADMIN' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                           params.value === 'INSTRUCTOR' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                           'bg-slate-50 text-slate-700 border-slate-200';
        return (
          <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${colorClass}`}>
            {role}
          </span>
        );
      }
    },
    { 
      field: 'overallScore', 
      headerName: 'Score', 
      width: 100, 
      renderCell: (params) => <span className="font-bold text-slate-700">{params.row.overallScore ?? 'N/A'}</span> 
    },
    { 
      field: 'ranking', 
      headerName: 'Rank', 
      width: 100,
      renderCell: (params) => (
        <span className={`font-bold ${params.value && params.value <= 3 ? 'text-amber-600' : 'text-slate-700'}`}>
          {params.value ? `#${params.value}` : 'N/A'}
        </span>
      )
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      renderCell: () => (
        <button className="px-3 py-1.5 border-2 border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50 font-bold text-xs rounded-lg transition-colors">
          Edit
        </button>
      )
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Global User Management</h1>
          <p className="text-slate-500 font-medium">View, filter, and manage all users across the platform.</p>
        </div>
        <button 
          onClick={() => {
            setFormData(prev => ({ ...prev, organizationId: selectedOrgId }));
            setOpenAddDialog(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} /> Add User
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div className="flex items-center gap-2 text-slate-600 font-bold shrink-0">
          <Filter size={20} /> Filter by Organization:
        </div>
        <select
          className="input-field py-2 bg-slate-50 border-slate-200 max-w-sm"
          value={selectedOrgId}
          onChange={(e) => setSelectedOrgId(Number(e.target.value))}
          disabled={loadingOrgs}
        >
          <option value="">Select Organization...</option>
          {organizations?.map((org) => (
            <option key={org.id} value={org.id}>{org.name}</option>
          ))}
        </select>
      </div>

      {!selectedOrgId ? (
        <div className="bg-white/50 border-2 border-dashed border-slate-200 rounded-3xl p-16 flex flex-col items-center justify-center text-center">
          <div className="w-20 h-20 bg-slate-100 text-slate-300 rounded-full flex items-center justify-center mb-4">
            <UserIcon size={40} />
          </div>
          <h3 className="text-xl font-bold text-slate-700 mb-2">No Organization Selected</h3>
          <p className="text-slate-500 font-medium max-w-md">Please choose an organization from the filter above to view its associated users.</p>
        </div>
      ) : loadingUsers ? (
        <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary-600" size={48} /></div>
      ) : (
        <AppDataGrid rows={users || []} columns={columns} height={600} />
      )}

      {openAddDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full my-8">
            <form onSubmit={(e) => { e.preventDefault(); createUserMutation.mutate(formData); }}>
              <div className="p-6 md:p-8 border-b border-slate-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center">
                  <UserIcon size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-900">Add New User</h2>
              </div>
              <div className="p-6 md:p-8 space-y-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Organization</label>
                  <select required className="input-field py-3 bg-white" value={formData.organizationId} onChange={(e) => setFormData({...formData, organizationId: Number(e.target.value)})}>
                    <option value="" disabled>Select Organization</option>
                    {organizations?.map((org) => <option key={org.id} value={org.id}>{org.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                    <input required className="input-field py-3" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                    <input required type="email" className="input-field py-3" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Password</label>
                    <input required type="password" className="input-field py-3" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Role</label>
                    <select required className="input-field py-3 bg-white" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value as Role})}>
                      {ROLES.map(role => <option key={role} value={role}>{role.replace('_', ' ')}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div className="p-6 bg-slate-50 rounded-b-3xl border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => setOpenAddDialog(false)} className="px-6 py-2.5 font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors">Cancel</button>
                <button type="submit" disabled={createUserMutation.isPending || !formData.organizationId} className="btn-primary flex items-center justify-center gap-2 min-w-[140px]">
                  {createUserMutation.isPending ? <Loader2 className="animate-spin" size={20} /> : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
