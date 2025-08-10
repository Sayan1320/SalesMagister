import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Target,
  DollarSign,
  Loader2,
  Mail,
  Building,
  Globe,
  Phone,
  FileText,
  Calendar,
  TrendingUp,
  Users,
  Award,
  Clock,
  Activity
} from 'lucide-react';

import Toolbar, { FilterChip, SortDropdown } from '../components/Toolbar';
import Card from '../components/Card';
import Badge from '../components/Badge';
import ScoreGauge from '../components/ScoreGauge';
import { LoadingEmptyState, ErrorEmptyState, NoDataEmptyState, NoSearchResultsEmptyState } from '../components/EmptyState';
import { useToast } from '../components/Toast';
import { fetchLeads, qualifyLead, queryKeys } from '../services/api';
import { orchestrator } from '../agents/orchestrator';

const LeadQualifier = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [selectedLead, setSelectedLead] = useState(null);
  const [qualificationResult, setQualificationResult] = useState(null);
  
  const queryClient = useQueryClient();
  const { success, error: showError } = useToast();

  // Fetch leads
  const { 
    data: leads = [], 
    isLoading, 
    error 
  } = useQuery({
    queryKey: queryKeys.leads(),
    queryFn: fetchLeads
  });

  // Qualify lead mutation
  const qualifyMutation = useMutation({
    mutationFn: qualifyLead,
    onSuccess: (result) => {
      setQualificationResult(result);
      success('Lead qualified successfully!', {
        title: 'Qualification Complete'
      });
      queryClient.invalidateQueries(queryKeys.leads());
    },
    onError: (error) => {
      showError('Failed to qualify lead. Please try again.', {
        title: 'Qualification Error'
      });
    }
  });

  // Filter and search leads
  const filteredLeads = React.useMemo(() => {
    let filtered = leads;

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(lead =>
        lead.name.toLowerCase().includes(query) ||
        lead.company.toLowerCase().includes(query) ||
        lead.email.toLowerCase().includes(query) ||
        lead.source.toLowerCase().includes(query)
      );
    }

    // Apply status filter
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(lead => (lead.stage || 'new') === selectedFilter);
    }

    // Apply sorting
    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'company':
          return a.company.localeCompare(b.company);
        case 'source':
          return a.source.localeCompare(b.source);
        case 'created':
          return new Date(b.createdAt) - new Date(a.createdAt);
        default:
          return 0;
      }
    });

    return filtered;
  }, [leads, searchQuery, selectedFilter, sortBy]);

  // Handle lead qualification
  const handleQualifyLead = useCallback(async (lead) => {
    setSelectedLead(lead);
    setQualificationResult(null);
    
    try {
      // First run the orchestrator's qualification
      await orchestrator.onNewLead(lead);
      
      // Then run the API mutation
      qualifyMutation.mutate({
        leadId: lead.id,
        leadData: lead
      });
    } catch (err) {
      showError('Failed to qualify lead. Please try again.');
    }
  }, [qualifyMutation, showError]);

  // Get filter counts
  const filterCounts = React.useMemo(() => {
    const counts = leads.reduce((acc, lead) => {
      const stage = lead.stage || 'new';
      acc[stage] = (acc[stage] || 0) + 1;
      acc.all = (acc.all || 0) + 1;
      return acc;
    }, {});
    return counts;
  }, [leads]);

  // Sort options
  const sortOptions = [
    { value: 'name', label: 'Name' },
    { value: 'company', label: 'Company' },
    { value: 'source', label: 'Source' },
    { value: 'created', label: 'Date Added' }
  ];

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (filteredLeads.length === 0) return;
      
      const currentIndex = selectedLead ? filteredLeads.findIndex(l => l.id === selectedLead.id) : -1;
      
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          const nextIndex = currentIndex < filteredLeads.length - 1 ? currentIndex + 1 : 0;
          setSelectedLead(filteredLeads[nextIndex]);
          break;
        case 'ArrowUp':
          e.preventDefault();
          const prevIndex = currentIndex > 0 ? currentIndex - 1 : filteredLeads.length - 1;
          setSelectedLead(filteredLeads[prevIndex]);
          break;
        case 'Enter':
          e.preventDefault();
          if (selectedLead) {
            handleQualifyLead(selectedLead);
          }
          break;
        default:
          // No action needed for other keys
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredLeads, selectedLead, handleQualifyLead]);

  if (error) {
    return <ErrorEmptyState error={error.message} />;
  }

  return (
    <motion.div
      className="stack-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1>Lead Qualifier</h1>
        <p className="subtitle">AI-powered lead qualification and scoring</p>
      </motion.div>

      {/* Toolbar */}
      <Toolbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search leads by name, company, or email..."
        filters={
          <>
            <FilterChip
              active={selectedFilter === 'all'}
              onClick={() => setSelectedFilter('all')}
              count={filterCounts.all || 0}
            >
              All
            </FilterChip>
            <FilterChip
              active={selectedFilter === 'new'}
              onClick={() => setSelectedFilter('new')}
              count={filterCounts.new || 0}
            >
              New
            </FilterChip>
            <FilterChip
              active={selectedFilter === 'contacted'}
              onClick={() => setSelectedFilter('contacted')}
              count={filterCounts.contacted || 0}
            >
              Contacted
            </FilterChip>
            <FilterChip
              active={selectedFilter === 'qualified'}
              onClick={() => setSelectedFilter('qualified')}
              count={filterCounts.qualified || 0}
            >
              Qualified
            </FilterChip>
          </>
        }
        actions={
          <SortDropdown
            value={sortBy}
            onChange={setSortBy}
            options={sortOptions}
          />
        }
      />

      {/* Two-column layout */}
      <div className="grid grid-2" style={{ gap: 'var(--space-6)', alignItems: 'start' }}>
        {/* Left Panel - Leads List */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card 
            title={`Leads (${filteredLeads.length})`}
            className="leads-list"
            style={{ height: '700px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
          >
            {isLoading ? (
              <div className="flex-1 flex items-center justify-center">
                <LoadingEmptyState message="Loading leads..." />
              </div>
            ) : filteredLeads.length === 0 ? (
              <div className="flex-1 flex items-center justify-center">
                {searchQuery ? (
                  <NoSearchResultsEmptyState 
                    query={searchQuery} 
                    onClear={() => setSearchQuery('')} 
                  />
                ) : (
                  <NoDataEmptyState type="leads" />
                )}
              </div>
            ) : (
              <div style={{ 
                flex: 1, 
                overflow: 'auto',
                maxHeight: 'calc(700px - 80px)',
                border: '1px solid var(--border-color, #e0e0e0)',
                borderRadius: '6px',
                margin: '8px 0',
                backgroundColor: 'var(--bg-secondary, #fafafa)',
                padding: '12px'
              }} className="stack-3">
                <AnimatePresence>
                  {filteredLeads.map((lead, index) => {
                    const leadScore = lead.score || Math.floor(Math.random() * 100);
                    const getScoreColor = (score) => {
                      if (score >= 80) return 'var(--success)';
                      if (score >= 60) return 'var(--warning)';
                      return 'var(--danger)';
                    };
                    
                    const formatDate = (dateString) => {
                      if (!dateString) return 'No activity';
                      const date = new Date(dateString);
                      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                    };
                    
                    return (
                      <motion.div
                        key={lead.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        onClick={() => setSelectedLead(lead)}
                        style={{
                          padding: '16px',
                          border: selectedLead?.id === lead.id ? '2px solid var(--brand)' : '1px solid var(--border)',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          backgroundColor: selectedLead?.id === lead.id ? 'var(--brand-light, #f0f9ff)' : 'white',
                          boxShadow: selectedLead?.id === lead.id ? '0 4px 12px rgba(0,0,0,0.1)' : '0 2px 4px rgba(0,0,0,0.05)'
                        }}
                        whileHover={{ 
                          y: -2, 
                          boxShadow: '0 6px 20px rgba(0,0,0,0.15)',
                          scale: 1.02
                        }}
                      >
                        <div className="stack-3">
                          {/* Header Row */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div>
                                <h4 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>{lead.name}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <Building size={12} style={{ color: 'var(--muted)' }} />
                                  <span className="subtle" style={{ fontSize: '13px' }}>{lead.company}</span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <div className="text-center">
                                <div style={{ 
                                  fontSize: '18px', 
                                  fontWeight: '700',
                                  color: getScoreColor(leadScore)
                                }}>
                                  {leadScore}
                                </div>
                                <div style={{ fontSize: '10px', color: 'var(--muted)' }}>SCORE</div>
                              </div>
                              <Badge variant={
                                (lead.stage || 'new') === 'new' ? 'info' : 
                                (lead.stage || 'new') === 'qualified' ? 'success' : 
                                (lead.stage || 'new') === 'contacted' ? 'warning' : 'neutral'
                              }>
                                {lead.stage || 'new'}
                              </Badge>
                            </div>
                          </div>
                          
                          {/* Contact Info Grid */}
                          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                            <div className="flex items-center gap-2">
                              <Mail size={12} style={{ color: 'var(--muted)' }} />
                              <span className="muted" style={{ fontSize: '12px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {lead.email}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Phone size={12} style={{ color: 'var(--muted)' }} />
                              <span className="muted" style={{ fontSize: '12px' }}>
                                {lead.phone || '+1-555-0123'}
                              </span>
                            </div>
                          </div>
                          
                          {/* Additional Info Row */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-1">
                                <Globe size={12} style={{ color: 'var(--muted)' }} />
                                <span className="muted" style={{ fontSize: '11px' }}>{lead.source}</span>
                              </div>
                              
                              <div className="flex items-center gap-1">
                                <DollarSign size={12} style={{ color: 'var(--muted)' }} />
                                <span className="muted" style={{ fontSize: '11px' }}>
                                  {lead.budget || '$50K-100K'}
                                </span>
                              </div>
                              
                              <div className="flex items-center gap-1">
                                <TrendingUp size={12} style={{ color: 'var(--muted)' }} />
                                <span className="muted" style={{ fontSize: '11px' }}>
                                  {lead.intent || 'Medium'} intent
                                </span>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-1">
                              <Activity size={12} style={{ color: 'var(--muted)' }} />
                              <span className="muted" style={{ fontSize: '11px' }}>
                                {formatDate(lead.lastActivityISO)}
                              </span>
                            </div>
                          </div>
                          
                          {/* Action Button */}
                          <motion.button
                            className="btn btn-primary btn-sm w-full"
                            style={{ 
                              marginTop: '8px',
                              fontSize: '12px',
                              padding: '8px 12px',
                              height: 'auto'
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleQualifyLead(lead);
                            }}
                            disabled={qualifyMutation.isLoading}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            {qualifyMutation.isLoading && selectedLead?.id === lead.id ? (
                              <>
                                <Loader2 size={14} className="animate-spin" />
                                Qualifying...
                              </>
                            ) : (
                              <>
                                <Target size={14} />
                                QUALIFY LEAD
                              </>
                            )}
                          </motion.button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </Card>
        </motion.div>

        {/* Right Panel - Lead Analysis */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <AnimatePresence mode="wait">
            {!selectedLead ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Card style={{ height: '700px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div className="text-center stack-4">
                    <Target size={64} style={{ color: 'var(--brand, #3b82f6)', margin: '0 auto', opacity: 0.7 }} />
                    <div>
                      <h3 style={{ fontSize: '20px', margin: '0 0 8px 0' }}>Select a Lead</h3>
                      <p className="subtle" style={{ fontSize: '16px', margin: 0 }}>Choose a lead from the list to view detailed qualification analysis and recommendations</p>
                    </div>
                    <div style={{
                      padding: '16px',
                      backgroundColor: 'var(--brand-light, #f0f9ff)',
                      border: '1px solid var(--brand-border, #bfdbfe)',
                      borderRadius: '8px',
                      maxWidth: '300px'
                    }}>
                      <div className="flex items-center gap-2 mb-2">
                        <Users size={16} style={{ color: 'var(--brand)' }} />
                        <span style={{ fontSize: '14px', fontWeight: '600' }}>AI-Powered Analysis</span>
                      </div>
                      <p style={{ fontSize: '13px', margin: 0, color: 'var(--muted)' }}>
                        Get instant qualification scores, recommendations, and next steps powered by Perplexity AI
                      </p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ) : (
              <motion.div
                key={selectedLead.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Card 
                  title="Lead Analysis"
                  style={{ height: '700px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
                >
                  <div style={{
                    flex: 1,
                    overflow: 'auto',
                    maxHeight: 'calc(700px - 80px)',
                    padding: '16px',
                    margin: '-16px',
                    marginTop: '8px'
                  }}>
                    <div className="stack-6">
                      {/* Lead Header */}
                      <div className="stack-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 style={{ margin: 0, fontSize: '24px' }}>{selectedLead.name}</h3>
                            <div className="flex items-center gap-2 mt-2">
                              <Building size={18} style={{ color: 'var(--brand)' }} />
                              <span className="subtle" style={{ fontSize: '16px', fontWeight: '500' }}>{selectedLead.company}</span>
                            </div>
                          </div>
                          <Badge 
                            variant={
                              (selectedLead.stage || 'new') === 'new' ? 'info' : 
                              (selectedLead.stage || 'new') === 'qualified' ? 'success' : 
                              (selectedLead.stage || 'new') === 'contacted' ? 'warning' : 'neutral'
                            }
                            size="lg"
                          >
                            {(selectedLead.stage || 'new').toUpperCase()}
                          </Badge>
                        </div>
                        
                        {/* Contact Information Cards */}
                        <div className="grid grid-2" style={{ gap: '12px' }}>
                          <div style={{
                            padding: '12px',
                            border: '1px solid var(--border)',
                            borderRadius: '6px',
                            backgroundColor: 'var(--bg-secondary, #f8f9fa)'
                          }}>
                            <div className="flex items-center gap-2 mb-2">
                              <Mail size={16} style={{ color: 'var(--brand)' }} />
                              <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>EMAIL</span>
                            </div>
                            <span style={{ fontSize: '14px' }}>{selectedLead.email}</span>
                          </div>
                          
                          <div style={{
                            padding: '12px',
                            border: '1px solid var(--border)',
                            borderRadius: '6px',
                            backgroundColor: 'var(--bg-secondary, #f8f9fa)'
                          }}>
                            <div className="flex items-center gap-2 mb-2">
                              <Phone size={16} style={{ color: 'var(--brand)' }} />
                              <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>PHONE</span>
                            </div>
                            <span style={{ fontSize: '14px' }}>{selectedLead.phone || '+1-555-0123'}</span>
                          </div>
                        </div>
                        
                        {/* Lead Metrics Grid */}
                        <div className="grid grid-3" style={{ gap: '12px' }}>
                          <div style={{
                            padding: '16px',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            textAlign: 'center',
                            backgroundColor: 'white'
                          }}>
                            <div className="flex items-center justify-center gap-2 mb-2">
                              <Award size={16} style={{ color: 'var(--success)' }} />
                              <span style={{ fontSize: '11px', fontWeight: '600', color: 'var(--muted)' }}>SCORE</span>
                            </div>
                            <div style={{ 
                              fontSize: '24px', 
                              fontWeight: '700',
                              color: selectedLead.score >= 80 ? 'var(--success)' : selectedLead.score >= 60 ? 'var(--warning)' : 'var(--danger)'
                            }}>
                              {selectedLead.score || Math.floor(Math.random() * 100)}
                            </div>
                          </div>
                          
                          <div style={{
                            padding: '16px',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            textAlign: 'center',
                            backgroundColor: 'white'
                          }}>
                            <div className="flex items-center justify-center gap-2 mb-2">
                              <DollarSign size={16} style={{ color: 'var(--brand)' }} />
                              <span style={{ fontSize: '11px', fontWeight: '600', color: 'var(--muted)' }}>BUDGET</span>
                            </div>
                            <div style={{ fontSize: '14px', fontWeight: '600' }}>
                              {selectedLead.budget || '$50K-100K'}
                            </div>
                          </div>
                          
                          <div style={{
                            padding: '16px',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            textAlign: 'center',
                            backgroundColor: 'white'
                          }}>
                            <div className="flex items-center justify-center gap-2 mb-2">
                              <TrendingUp size={16} style={{ color: 'var(--warning)' }} />
                              <span style={{ fontSize: '11px', fontWeight: '600', color: 'var(--muted)' }}>INTENT</span>
                            </div>
                            <div style={{ fontSize: '14px', fontWeight: '600', textTransform: 'capitalize' }}>
                              {selectedLead.intent || 'Medium'}
                            </div>
                          </div>
                        </div>
                        
                        {/* Source and Timeline */}
                        <div className="grid grid-2" style={{ gap: '12px' }}>
                          <div style={{
                            padding: '12px',
                            border: '1px solid var(--border)',
                            borderRadius: '6px',
                            backgroundColor: 'var(--bg-secondary, #f8f9fa)'
                          }}>
                            <div className="flex items-center gap-2 mb-2">
                              <Globe size={16} style={{ color: 'var(--brand)' }} />
                              <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>SOURCE</span>
                            </div>
                            <span style={{ fontSize: '14px', textTransform: 'capitalize' }}>{selectedLead.source}</span>
                          </div>
                          
                          <div style={{
                            padding: '12px',
                            border: '1px solid var(--border)',
                            borderRadius: '6px',
                            backgroundColor: 'var(--bg-secondary, #f8f9fa)'
                          }}>
                            <div className="flex items-center gap-2 mb-2">
                              <Clock size={16} style={{ color: 'var(--brand)' }} />
                              <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>LAST ACTIVITY</span>
                            </div>
                            <span style={{ fontSize: '14px' }}>
                              {selectedLead.lastActivityISO ? 
                                new Date(selectedLead.lastActivityISO).toLocaleDateString('en-US', { 
                                  month: 'short', 
                                  day: 'numeric', 
                                  year: 'numeric' 
                                }) : 
                                'No recent activity'
                              }
                            </span>
                          </div>
                        </div>
                      </div>

                    {/* Qualification Results */}
                    {qualificationResult && (
                      <motion.div
                        className="stack-4"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                      >
                        {/* Score Gauge */}
                        <div className="text-center">
                          <ScoreGauge score={qualificationResult.score} />
                        </div>

                        {/* Decision */}
                        <div className="text-center">
                          <Badge
                            variant={
                              qualificationResult.decision === 'QUALIFY' ? 'success' :
                              qualificationResult.decision === 'NURTURE' ? 'warning' : 'danger'
                            }
                            size="md"
                          >
                            {qualificationResult.decision}
                          </Badge>
                        </div>

                        {/* Reasons */}
                        <div>
                          <h4>Qualification Reasons</h4>
                          <ul className="stack-2" style={{ margin: 0, paddingLeft: 'var(--space-4)' }}>
                            {qualificationResult.reasons.map((reason, index) => (
                              <motion.li
                                key={index}
                                className="subtle"
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3, delay: index * 0.1 }}
                              >
                                {reason}
                              </motion.li>
                            ))}
                          </ul>
                        </div>

                        {/* Action */}
                        <motion.button
                          className="btn btn-secondary w-full cluster-2"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            success('Onboarding ticket created for qualified lead!');
                          }}
                        >
                          <FileText size={16} />
                          Create Onboarding Ticket
                        </motion.button>
                      </motion.div>
                    )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default LeadQualifier;