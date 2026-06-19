import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import api from '../../api/axios';
import { Settings, Save, Server, Loader2, CreditCard, MessageSquare, Plus, Trash2, Key } from 'lucide-react';

const ConfigManagement = () => {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<'ai' | 'subscriptions'>('ai');

  // Since we don't have real APIs for these config endpoints yet, we will mock the state 
  // and handle mutations with fake promises for the UI demonstration.
  
  const [aiConfig, setAiConfig] = useState({
    modelName: 'gpt-4o',
    systemPrompt: 'You are an expert HR assessor. Your task is to generate challenging, realistic technical questions...',
    temperature: 0.7,
    maxTokens: 2000,
    apiKey: 'sk-xxxxxxxxxxxxxxxxxxxxxxxx'
  });

  const [subscriptions, setSubscriptions] = useState([
    { id: 1, name: 'FREE', price: 0, maxUsers: 10, maxAssessments: 5 },
    { id: 2, name: 'BASIC', price: 49, maxUsers: 50, maxAssessments: 20 },
    { id: 3, name: 'PRO', price: 149, maxUsers: 250, maxAssessments: 100 },
    { id: 4, name: 'ENTERPRISE', price: 499, maxUsers: 9999, maxAssessments: 9999 },
  ]);

  const saveAiConfigMutation = useMutation({
    mutationFn: async () => {
      // Mock API Call
      return new Promise((resolve) => setTimeout(resolve, 1000));
    },
    onSuccess: () => enqueueSnackbar('AI Configuration saved successfully', { variant: 'success' })
  });

  const saveSubConfigMutation = useMutation({
    mutationFn: async () => {
      // Mock API Call
      return new Promise((resolve) => setTimeout(resolve, 1000));
    },
    onSuccess: () => enqueueSnackbar('Subscription tiers updated successfully', { variant: 'success' })
  });

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">System Configuration</h1>
        <p className="text-slate-500 font-medium">Manage global AI parameters and platform subscription tiers.</p>
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('ai')}
          className={`flex items-center gap-2 px-6 py-4 text-sm font-bold border-b-2 transition-colors ${
            activeTab === 'ai' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Server size={18} /> AI & Prompts
        </button>
        <button
          onClick={() => setActiveTab('subscriptions')}
          className={`flex items-center gap-2 px-6 py-4 text-sm font-bold border-b-2 transition-colors ${
            activeTab === 'subscriptions' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <CreditCard size={18} /> Subscriptions
        </button>
      </div>

      {activeTab === 'ai' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8 space-y-8">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center">
              <MessageSquare size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">AI Generation Engine</h2>
              <p className="text-sm font-medium text-slate-500">Configure how the system generates questions and explanations.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Model Selection</label>
                <select 
                  className="input-field py-3 bg-white"
                  value={aiConfig.modelName}
                  onChange={(e) => setAiConfig({...aiConfig, modelName: e.target.value})}
                >
                  <option value="gpt-4o">GPT-4o (Recommended)</option>
                  <option value="gpt-4-turbo">GPT-4 Turbo</option>
                  <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                  <option value="claude-3-opus">Claude 3 Opus</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">API Key</label>
                <div className="relative">
                  <Key size={18} className="absolute left-3 top-3.5 text-slate-400" />
                  <input 
                    type="password" 
                    className="input-field py-3 pl-10" 
                    value={aiConfig.apiKey}
                    onChange={(e) => setAiConfig({...aiConfig, apiKey: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Temperature ({aiConfig.temperature})</label>
                  <input 
                    type="range" 
                    min="0" max="2" step="0.1" 
                    className="w-full mt-2" 
                    value={aiConfig.temperature}
                    onChange={(e) => setAiConfig({...aiConfig, temperature: parseFloat(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Max Tokens</label>
                  <input 
                    type="number" 
                    className="input-field py-2" 
                    value={aiConfig.maxTokens}
                    onChange={(e) => setAiConfig({...aiConfig, maxTokens: parseInt(e.target.value)})}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Global System Prompt</label>
              <textarea 
                className="input-field p-4 min-h-[250px] font-mono text-sm resize-none"
                value={aiConfig.systemPrompt}
                onChange={(e) => setAiConfig({...aiConfig, systemPrompt: e.target.value})}
                placeholder="Enter the master prompt instructions for the AI..."
              ></textarea>
              <p className="mt-2 text-xs font-medium text-slate-500">This prompt acts as the foundational instruction set for all AI operations within the platform.</p>
            </div>
          </div>

          <div className="flex justify-end pt-6 border-t border-slate-100">
            <button 
              onClick={() => saveAiConfigMutation.mutate()}
              disabled={saveAiConfigMutation.isPending}
              className="btn-primary flex items-center justify-center gap-2 min-w-[160px]"
            >
              {saveAiConfigMutation.isPending ? <Loader2 className="animate-spin" size={20} /> : <><Save size={20} /> Save Configuration</>}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'subscriptions' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 md:p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                <CreditCard size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Subscription Plans</h2>
                <p className="text-sm font-medium text-slate-500">Manage pricing and limits for organizational tiers.</p>
              </div>
            </div>
            <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-bold text-sm rounded-xl hover:bg-slate-50 flex items-center gap-2">
              <Plus size={16} /> Add Tier
            </button>
          </div>
          
          <div className="p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {subscriptions.map((sub, index) => (
                <div key={sub.id} className="border-2 border-slate-100 rounded-2xl p-5 hover:border-primary-200 transition-colors relative group">
                  <div className="flex justify-between items-start mb-4">
                    <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-full">{sub.name}</span>
                    <button className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  
                  <div className="mb-6">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Monthly Price ($)</label>
                    <input 
                      type="number" 
                      className="text-2xl font-extrabold w-full border-none p-0 focus:ring-0 text-slate-900 placeholder-slate-300"
                      value={sub.price}
                      onChange={(e) => {
                        const newSubs = [...subscriptions];
                        newSubs[index].price = parseInt(e.target.value) || 0;
                        setSubscriptions(newSubs);
                      }}
                    />
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Max Users</label>
                      <input 
                        type="number" 
                        className="input-field py-2 px-3 text-sm font-bold text-slate-700" 
                        value={sub.maxUsers}
                        onChange={(e) => {
                          const newSubs = [...subscriptions];
                          newSubs[index].maxUsers = parseInt(e.target.value) || 0;
                          setSubscriptions(newSubs);
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Max Assessments</label>
                      <input 
                        type="number" 
                        className="input-field py-2 px-3 text-sm font-bold text-slate-700" 
                        value={sub.maxAssessments}
                        onChange={(e) => {
                          const newSubs = [...subscriptions];
                          newSubs[index].maxAssessments = parseInt(e.target.value) || 0;
                          setSubscriptions(newSubs);
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex justify-end pt-8 mt-4">
              <button 
                onClick={() => saveSubConfigMutation.mutate()}
                disabled={saveSubConfigMutation.isPending}
                className="btn-primary flex items-center justify-center gap-2 min-w-[160px]"
              >
                {saveSubConfigMutation.isPending ? <Loader2 className="animate-spin" size={20} /> : <><Save size={20} /> Save Tiers</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConfigManagement;
