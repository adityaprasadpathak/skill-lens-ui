import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import api from '../../api/axios';
import type { Organization } from '../../types';
import { AppDataGrid } from '../../components/common/AppDataGrid';
import type { AppDataGridColumn } from '../../components/common/AppDataGrid';
import { Building2, Plus, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

const SUBSCRIPTION_PLANS = ['FREE', 'BASIC', 'PRO', 'ENTERPRISE'];

const ManageOrganizations = () => {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openSubDialog, setOpenSubDialog] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    logo: '',
    website: '',
    contactPerson: '',
    subscriptionPlan: 'FREE'
  });
  const [newPlan, setNewPlan] = useState('');

  const { data: organizations, isLoading, error } = useQuery({
    queryKey: ['organizations'],
    queryFn: async () => {
      const response = await api.get<Organization[]>('/organizations');
      const data = response.data;
      return typeof data === 'string' ? JSON.parse(data) : data;
    }
  });

  const { data: plans } = useQuery({
    queryKey: ['subscriptions'],
    queryFn: async () => {
      try {
        const response = await api.get<any[]>('/subscriptions');
        if (response.data && response.data.length > 0) {
          if (typeof response.data[0] === 'string') return response.data as string[];
          if (response.data[0].name) return response.data.map(p => p.name);
        }
        return SUBSCRIPTION_PLANS;
      } catch (err) {
        return SUBSCRIPTION_PLANS;
      }
    }
  });

  const availablePlans = plans || SUBSCRIPTION_PLANS;

  const createMutation = useMutation({
    mutationFn: async (newOrg: any) => {
      const response = await api.post<Organization>('/organizations', newOrg);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
      enqueueSnackbar('Organization created successfully', { variant: 'success' });
      setOpenAddDialog(false);
      setFormData({ name: '', logo: '', website: '', contactPerson: '', subscriptionPlan: 'FREE' });
    },
    onError: () => enqueueSnackbar('Failed to create organization', { variant: 'error' })
  });

  const updateSubMutation = useMutation({
    mutationFn: async ({ orgId, planId }: { orgId: number, planId: string }) => {
      const response = await api.put(`/organizations/${orgId}/subscription`, { planId });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
      enqueueSnackbar('Subscription updated successfully', { variant: 'success' });
      setOpenSubDialog(false);
    },
    onError: () => enqueueSnackbar('Failed to update subscription', { variant: 'error' })
  });

  const columns: AppDataGridColumn[] = [
    { 
      field: 'name', 
      headerName: 'Organization', 
      flex: 1, 
      minWidth: 250,
      renderCell: (params) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
            <Building2 size={20} />
          </div>
          <span className="font-bold text-slate-900">{params.row.name}</span>
        </div>
      )
    },
    { field: 'contactPerson', headerName: 'Contact', flex: 1, minWidth: 150 },
    { 
      field: 'website', 
      headerName: 'Website', 
      flex: 1, 
      minWidth: 150,
      renderCell: (params) => (
        <a href={params.value.startsWith('http') ? params.value : `https://${params.value}`} target="_blank" rel="noreferrer" className="text-primary-600 font-bold hover:underline">
          {params.value}
        </a>
      )
    },
    { 
      field: 'subscriptionPlan', 
      headerName: 'Subscription', 
      width: 150,
      renderCell: (params) => {
        const planName = typeof params.value === 'string' ? params.value : (params.value?.name || 'FREE');
        const colorClass = planName.toUpperCase() === 'ENTERPRISE' ? 'bg-purple-100 text-purple-700 border-purple-200' : 
                           planName.toUpperCase() === 'PRO' ? 'bg-blue-100 text-blue-700 border-blue-200' : 
                           'bg-slate-100 text-slate-700 border-slate-200';
        return (
          <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${colorClass}`}>
            {planName.toUpperCase()}
          </span>
        );
      }
    },
    { 
      field: 'activeStatus', 
      headerName: 'Status', 
      width: 120,
      renderCell: (params) => (
        <span className={`flex items-center gap-1.5 text-xs font-bold ${params.value ? 'text-emerald-600' : 'text-slate-400'}`}>
          <span className={`w-2 h-2 rounded-full ${params.value ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
          {params.value ? 'Active' : 'Inactive'}
        </span>
      )
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      renderCell: (params) => (
        <button 
          onClick={() => {
            setSelectedOrg(params.row as Organization);
            setNewPlan(typeof params.row.subscriptionPlan === 'string' ? params.row.subscriptionPlan : (params.row.subscriptionPlan?.name || 'FREE'));
            setOpenSubDialog(true);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 border-2 border-slate-200 text-slate-600 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 font-bold text-xs rounded-lg transition-colors"
        >
          Change Plan
        </button>
      )
    }
  ];

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary-600" size={48} /></div>;
  if (error) return <div className="p-6 bg-red-50 text-red-600 font-bold rounded-xl flex items-center gap-3"><AlertCircle /> Error loading organizations.</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Organizations</h1>
          <p className="text-slate-500 font-medium">Manage your tenants and subscriptions here.</p>
        </div>
        <button 
          onClick={() => setOpenAddDialog(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} /> Add Organization
        </button>
      </div>

      <AppDataGrid rows={organizations || []} columns={columns} height={650} />

      {openAddDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full my-8">
            <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(formData); }}>
              <div className="p-6 md:p-8 border-b border-slate-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center">
                  <Building2 size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-900">Add New Organization</h2>
              </div>
              <div className="p-6 md:p-8 space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Organization Name</label>
                  <input required className="input-field py-3" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Contact Person</label>
                  <input required className="input-field py-3" value={formData.contactPerson} onChange={(e) => setFormData({...formData, contactPerson: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Website</label>
                  <input className="input-field py-3" value={formData.website} onChange={(e) => setFormData({...formData, website: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Subscription Plan</label>
                  <select required className="input-field py-3 bg-white" value={formData.subscriptionPlan} onChange={(e) => setFormData({...formData, subscriptionPlan: e.target.value})}>
                    {availablePlans.map(plan => <option key={plan} value={plan}>{plan}</option>)}
                  </select>
                </div>
              </div>
              <div className="p-6 bg-slate-50 rounded-b-3xl border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => setOpenAddDialog(false)} className="px-6 py-2.5 font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors">Cancel</button>
                <button type="submit" disabled={createMutation.isPending} className="btn-primary flex items-center justify-center gap-2 min-w-[180px]">
                  {createMutation.isPending ? <Loader2 className="animate-spin" size={20} /> : 'Create Organization'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {openSubDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full">
            <div className="p-6 border-b border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center">
                <ArrowRight size={20} />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Update Subscription</h2>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm font-medium text-slate-500">Change subscription plan for <b className="text-slate-900">{selectedOrg?.name}</b>.</p>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Select Plan</label>
                <select className="input-field py-3 bg-white" value={newPlan} onChange={(e) => setNewPlan(e.target.value)}>
                  {availablePlans.map(plan => <option key={plan} value={plan}>{plan}</option>)}
                </select>
              </div>
            </div>
            <div className="p-6 bg-slate-50 rounded-b-3xl border-t border-slate-100 flex justify-end gap-3">
              <button type="button" onClick={() => setOpenSubDialog(false)} className="px-6 py-2.5 font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors">Cancel</button>
              <button 
                onClick={() => selectedOrg && newPlan && updateSubMutation.mutate({ orgId: selectedOrg.id, planId: newPlan })}
                disabled={updateSubMutation.isPending} 
                className="btn-primary flex items-center justify-center min-w-[120px]"
              >
                {updateSubMutation.isPending ? <Loader2 className="animate-spin" size={20} /> : 'Update Plan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageOrganizations;
