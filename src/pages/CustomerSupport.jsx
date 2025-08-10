import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  MessageSquare, 
  Send, 
  RefreshCw, 
  User, 
  Clock, 
  Sparkles,
  Loader2,
  Copy,
  FileText,
  CheckSquare,
  Square,
  Mail,
  Calendar,
  Tag,
  Star,
  UserCheck
} from 'lucide-react';

import Tabs from '../components/Tabs';
import Card from '../components/Card';
import Badge, { StatusBadge, PriorityBadge } from '../components/Badge';
import { LoadingEmptyState, ErrorEmptyState, NoDataEmptyState } from '../components/EmptyState';
import { useToast } from '../components/Toast';
import { fetchTickets, generateTicketReply, sendTicketReply, queryKeys } from '../services/api';
import { orchestrator } from '../agents/orchestrator';

const CustomerSupport = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [aiDraft, setAiDraft] = useState('');
  const [isGeneratingDraft, setIsGeneratingDraft] = useState(false);
  const [nextSteps, setNextSteps] = useState([]);
  const [responseMetadata, setResponseMetadata] = useState(null);
  
  const queryClient = useQueryClient();
  const { success, error: showError } = useToast();

  // Fetch tickets
  const { 
    data: tickets = [], 
    isLoading, 
    error 
  } = useQuery({
    queryKey: queryKeys.tickets(),
    queryFn: fetchTickets
  });

  // Send reply mutation
  const sendReplyMutation = useMutation({
    mutationFn: sendTicketReply,
    onSuccess: () => {
      success('Reply sent successfully!', {
        title: 'Ticket Updated'
      });
      setAiDraft('');
      setSelectedTicket(prev => ({ ...prev, status: 'in_progress' }));
      queryClient.invalidateQueries(queryKeys.tickets());
    },
    onError: () => {
      showError('Failed to send reply. Please try again.', {
        title: 'Send Error'
      });
    }
  });

  // Filter tickets by tab
  const filteredTickets = React.useMemo(() => {
    if (activeTab === 'all') return tickets;
    return tickets.filter(ticket => ticket.status === activeTab);
  }, [tickets, activeTab]);

  // Get tab counts
  const tabCounts = React.useMemo(() => {
    const counts = tickets.reduce((acc, ticket) => {
      acc[ticket.status] = (acc[ticket.status] || 0) + 1;
      acc.all = (acc.all || 0) + 1;
      return acc;
    }, {});
    return counts;
  }, [tickets]);

  // Generate AI draft
  const handleGenerateDraft = useCallback(async (ticket) => {
    if (!ticket) return;
    
    setIsGeneratingDraft(true);
    try {
      console.log('🎫 Generating AI response for ticket:', ticket.id, ticket.subject);
      
      // Use the enhanced support agent directly with Groq integration
      const { supportAgent } = await import('../agents/supportAgent');
      const result = await supportAgent.draftSupportReply(ticket);
      
      console.log('🤖 Support agent result:', result);
      
      // Set the AI generated response
      setAiDraft(result.suggestedResponse);
      
      // Store metadata for display
      setResponseMetadata({
        aiPowered: result.aiPowered,
        generationMethod: result.generationMethod,
        confidence: result.confidence,
        sentiment: result.sentiment,
        urgency: result.urgency,
        escalationNeeded: result.escalationNeeded,
        analysisDetails: result.analysisDetails,
        timestamp: result.timestamp,
        fallbackReason: result.fallbackReason
      });
      
      // Set recommended next steps based on the analysis
      const steps = [
        { id: 1, text: 'Follow up with customer within 24 hours', completed: false },
        { id: 2, text: 'Update internal knowledge base if new issue', completed: false },
        { id: 3, text: 'Check for similar open tickets', completed: false }
      ];
      
      // Add escalation step if needed
      if (result.escalationNeeded) {
        steps.push({ 
          id: 4, 
          text: 'URGENT: Escalate to technical team immediately', 
          completed: false 
        });
      }
      
      // Add additional steps based on analysis
      if (result.nextSteps && result.nextSteps.length > 0) {
        result.nextSteps.forEach((step, index) => {
          steps.push({
            id: steps.length + 1,
            text: step,
            completed: false
          });
        });
      }
      
      setNextSteps(steps);
      
      // Show success message with AI indication
      if (result.aiPowered) {
        success('🤖 AI-powered response generated successfully!', {
          description: `Used ${result.generationMethod} with ${Math.round((result.confidence || 0) * 100)}% confidence`
        });
      } else {
        success('📝 Response generated using template', {
          description: result.fallbackReason || 'AI service unavailable'
        });
      }
      
    } catch (err) {
      console.error('❌ Failed to generate response:', err);
      showError('Failed to generate AI response. Please try again.', {
        description: err.message
      });
    } finally {
      setIsGeneratingDraft(false);
    }
  }, [success, showError]);

  // Handle ticket selection
  const handleTicketSelect = useCallback((ticket) => {
    setSelectedTicket(ticket);
    setAiDraft('');
    setNextSteps([]);
    setResponseMetadata(null);
    
    // Auto-generate draft for new selection
    if (ticket) {
      handleGenerateDraft(ticket);
    }
  }, [handleGenerateDraft]);

  // Copy to clipboard
  const handleCopyDraft = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(aiDraft);
      success('Response copied to clipboard!');
    } catch (err) {
      showError('Failed to copy to clipboard');
    }
  }, [aiDraft, success, showError]);

  // Send reply
  const handleSendReply = useCallback(() => {
    if (!selectedTicket || !aiDraft.trim()) return;
    
    sendReplyMutation.mutate({
      ticketId: selectedTicket.id,
      message: aiDraft,
      ticketData: selectedTicket
    });
  }, [selectedTicket, aiDraft, sendReplyMutation]);

  // Toggle next step
  const toggleNextStep = useCallback((stepId) => {
    setNextSteps(prev => 
      prev.map(step => 
        step.id === stepId ? { ...step, completed: !step.completed } : step
      )
    );
  }, []);

  // Avatar component
  const Avatar = ({ name, size = 32 }) => {
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase();
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          backgroundColor: 'var(--brand-light)',
          color: 'var(--brand)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: `${size * 0.4}px`,
          fontWeight: '600'
        }}
      >
        {initials}
      </div>
    );
  };

  const tabs = [
    { id: 'all', label: 'All', count: tabCounts.all || 0 },
    { id: 'open', label: 'Open', count: tabCounts.open || 0 },
    { id: 'in_progress', label: 'In Progress', count: tabCounts.in_progress || 0 },
    { id: 'resolved', label: 'Resolved', count: tabCounts.resolved || 0 }
  ];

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
        <h1>Customer Support</h1>
        <p className="subtitle">AI-powered customer support ticket management</p>
      </motion.div>

      {/* Tabs */}
      <Tabs 
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Two-column layout */}
      <div className="grid grid-2" style={{ gap: 'var(--space-6)', alignItems: 'start' }}>
        {/* Left Panel - Tickets List */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card 
            title={`Tickets (${filteredTickets.length})`}
            style={{ height: '700px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
          >
            {isLoading ? (
              <div className="flex-1 flex items-center justify-center">
                <LoadingEmptyState message="Loading tickets..." />
              </div>
            ) : filteredTickets.length === 0 ? (
              <div className="flex-1 flex items-center justify-center">
                <NoDataEmptyState type="tickets" />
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
                  {filteredTickets.map((ticket, index) => {
                    const formatDate = (dateString) => {
                      if (!dateString) return 'No date';
                      const date = new Date(dateString);
                      const now = new Date();
                      const diffMs = now - date;
                      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
                      const diffDays = Math.floor(diffHours / 24);
                      
                      if (diffHours < 1) return 'Just now';
                      if (diffHours < 24) return `${diffHours}h ago`;
                      if (diffDays < 7) return `${diffDays}d ago`;
                      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                    };
                    
                    const getResponseTime = (ticket) => {
                      if (!ticket.createdAtISO && !ticket.createdAt) return 'N/A';
                      const created = new Date(ticket.createdAtISO || ticket.createdAt);
                      const now = new Date();
                      const diffHours = Math.floor((now - created) / (1000 * 60 * 60));
                      return diffHours < 24 ? `${diffHours}h` : `${Math.floor(diffHours / 24)}d`;
                    };
                    
                    return (
                      <motion.div
                        key={ticket.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        onClick={() => handleTicketSelect(ticket)}
                        style={{
                          padding: '16px',
                          border: selectedTicket?.id === ticket.id ? '2px solid var(--brand)' : '1px solid var(--border)',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          backgroundColor: selectedTicket?.id === ticket.id ? 'var(--brand-light, #f0f9ff)' : 'white',
                          boxShadow: selectedTicket?.id === ticket.id ? '0 4px 12px rgba(0,0,0,0.1)' : '0 2px 4px rgba(0,0,0,0.05)'
                        }}
                        whileHover={{ 
                          y: -2, 
                          boxShadow: '0 6px 20px rgba(0,0,0,0.15)',
                          scale: 1.02
                        }}
                      >
                        <div className="stack-3">
                          {/* Header Row */}
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-3 flex-1">
                              <Avatar name={ticket.customerName} size={40} />
                              
                              <div className="flex-1">
                                <h4 style={{ 
                                  margin: 0, 
                                  fontSize: '16px', 
                                  fontWeight: '600',
                                  marginBottom: '4px'
                                }}>
                                  {ticket.subject}
                                </h4>
                                
                                <div className="flex items-center gap-2 mb-2">
                                  <User size={12} style={{ color: 'var(--muted)' }} />
                                  <span className="subtle" style={{ fontSize: '13px' }}>
                                    {ticket.customerName}
                                  </span>
                                  <span className="muted">•</span>
                                  <span className="muted" style={{ fontSize: '12px' }}>#{ticket.id}</span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <div className="text-center">
                                <div style={{ 
                                  fontSize: '11px', 
                                  fontWeight: '600',
                                  color: 'var(--muted)',
                                  textTransform: 'uppercase'
                                }}>
                                  Age
                                </div>
                                <div style={{ fontSize: '13px', fontWeight: '600' }}>
                                  {getResponseTime(ticket)}
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Status and Priority Row */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <PriorityBadge priority={ticket.priority} size="xs" />
                              <StatusBadge status={ticket.status} size="xs" />
                              
                              <div className="flex items-center gap-1">
                                <Tag size={12} style={{ color: 'var(--muted)' }} />
                                <Badge variant="neutral" size="xs">{ticket.category}</Badge>
                              </div>
                            </div>
                            
                            {ticket.assignee && (
                              <div className="flex items-center gap-1">
                                <UserCheck size={12} style={{ color: 'var(--muted)' }} />
                                <span className="muted" style={{ fontSize: '11px' }}>
                                  {ticket.assignee}
                                </span>
                              </div>
                            )}
                          </div>
                          
                          {/* Contact Info */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-1">
                                <Mail size={12} style={{ color: 'var(--muted)' }} />
                                <span className="muted" style={{ 
                                  fontSize: '11px',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  maxWidth: '120px'
                                }}>
                                  {ticket.customerEmail}
                                </span>
                              </div>
                              
                              {ticket.csat && (
                                <div className="flex items-center gap-1">
                                  <Star size={12} style={{ color: 'var(--warning)' }} />
                                  <span className="muted" style={{ fontSize: '11px' }}>
                                    {ticket.csat}/5 CSAT
                                  </span>
                                </div>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-1">
                              <Clock size={12} style={{ color: 'var(--muted)' }} />
                              <span className="muted" style={{ fontSize: '11px' }}>
                                {formatDate(ticket.createdAtISO || ticket.createdAt)}
                              </span>
                            </div>
                          </div>
                          
                          {/* Message Preview */}
                          <div style={{
                            padding: '10px',
                            backgroundColor: 'var(--bg-tertiary, #f1f5f9)',
                            borderRadius: '6px',
                            border: '1px solid var(--border-light, #e2e8f0)'
                          }}>
                            <p className="muted" style={{ 
                              margin: 0, 
                              fontSize: '12px',
                              lineHeight: '1.4',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden'
                            }}>
                              {ticket.message}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </Card>
        </motion.div>

        {/* Right Panel - Ticket Details & AI Response */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <AnimatePresence mode="wait">
            {!selectedTicket ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Card style={{ height: '700px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div className="text-center stack-4">
                    <MessageSquare size={64} style={{ color: 'var(--brand, #3b82f6)', margin: '0 auto', opacity: 0.7 }} />
                    <div>
                      <h3 style={{ fontSize: '20px', margin: '0 0 8px 0' }}>Select a Ticket</h3>
                      <p className="subtle" style={{ fontSize: '16px', margin: 0 }}>Choose a support ticket to view detailed information and generate AI-powered responses</p>
                    </div>
                    <div style={{
                      padding: '16px',
                      backgroundColor: 'var(--brand-light, #f0f9ff)',
                      border: '1px solid var(--brand-border, #bfdbfe)',
                      borderRadius: '8px',
                      maxWidth: '300px'
                    }}>
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles size={16} style={{ color: 'var(--brand)' }} />
                        <span style={{ fontSize: '14px', fontWeight: '600' }}>AI-Powered Assistance</span>
                      </div>
                      <p style={{ fontSize: '13px', margin: 0, color: 'var(--muted)' }}>
                        Get intelligent response drafts, sentiment analysis, and automated next steps powered by Perplexity AI
                      </p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ) : (
              <motion.div
                key={selectedTicket.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Card 
                  title="Ticket Details & AI Response"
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
                    {/* Ticket Meta */}
                    <div className="stack-4">
                      <div>
                        <h3>{selectedTicket.subject}</h3>
                        <div className="cluster-3">
                          <PriorityBadge priority={selectedTicket.priority} />
                          <StatusBadge status={selectedTicket.status} />
                          <Badge variant="neutral">#{selectedTicket.id}</Badge>
                        </div>
                      </div>
                      
                      <div className="grid grid-2" style={{ gap: 'var(--space-3)' }}>
                        <div className="cluster-2">
                          <User size={14} style={{ color: 'var(--muted)' }} />
                          <span className="muted">{selectedTicket.customerName}</span>
                        </div>
                        <div className="cluster-2">
                          <Mail size={14} style={{ color: 'var(--muted)' }} />
                          <span className="muted">{selectedTicket.customerEmail}</span>
                        </div>
                        <div className="cluster-2">
                          <Tag size={14} style={{ color: 'var(--muted)' }} />
                          <span className="muted">{selectedTicket.category}</span>
                        </div>
                        <div className="cluster-2">
                          <Calendar size={14} style={{ color: 'var(--muted)' }} />
                          <span className="muted">
                            {new Date(selectedTicket.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      
                      <div>
                        <h4>Customer Message</h4>
                        <p className="subtle" style={{ 
                          padding: 'var(--space-3)',
                          backgroundColor: 'var(--bg-secondary)',
                          borderRadius: 'var(--radius)',
                          margin: 0
                        }}>
                          {selectedTicket.message}
                        </p>
                      </div>
                    </div>

                    {/* AI Response */}
                    <div className="stack-4">
                      <div className="flex items-center justify-between">
                        <h4 className="cluster-2">
                          <Sparkles size={16} style={{ color: 'var(--brand)' }} />
                          AI Generated Response
                        </h4>
                        
                        <motion.button
                          className="btn btn-ghost btn-sm cluster-2"
                          onClick={() => handleGenerateDraft(selectedTicket)}
                          disabled={isGeneratingDraft}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {isGeneratingDraft ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <RefreshCw size={14} />
                          )}
                          Regenerate
                        </motion.button>
                      </div>
                      
                      {/* Response Analysis Info */}
                      {responseMetadata && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="cluster-3"
                          style={{
                            padding: 'var(--space-2) var(--space-3)',
                            backgroundColor: responseMetadata.aiPowered ? 'var(--success-light)' : 'var(--warning-light)',
                            border: `1px solid ${responseMetadata.aiPowered ? 'var(--success)' : 'var(--warning)'}`,
                            borderRadius: 'var(--radius)',
                            fontSize: '0.75rem'
                          }}
                        >
                          <Badge variant={responseMetadata.aiPowered ? 'success' : 'warning'} size="xs">
                            {responseMetadata.aiPowered ? '🤖 AI-Powered' : '📝 Template-Based'}
                          </Badge>
                          
                          {responseMetadata.aiPowered ? (
                            <div className="cluster-2">
                              <span>Intent: <strong>{responseMetadata.analysisDetails?.intent || 'general'}</strong></span>
                              <span>•</span>
                              <span>Sentiment: <strong>{responseMetadata.sentiment}</strong></span>
                              <span>•</span>
                              <span>Urgency: <strong>{responseMetadata.urgency}</strong></span>
                              <span>•</span>
                              <span>Confidence: <strong>{Math.round((responseMetadata.confidence || 0) * 100)}%</strong></span>
                              {responseMetadata.escalationNeeded && (
                                <>
                                  <span>•</span>
                                  <Badge variant="danger" size="xs">⚠️ Escalation Required</Badge>
                                </>
                              )}
                            </div>
                          ) : (
                            <div className="cluster-2">
                              <span>Reason: <strong>{responseMetadata.fallbackReason || 'AI service unavailable'}</strong></span>
                            </div>
                          )}
                        </motion.div>
                      )}
                      
                      <div style={{ position: 'relative' }}>
                        <textarea
                          value={aiDraft}
                          onChange={(e) => setAiDraft(e.target.value)}
                          placeholder={isGeneratingDraft ? "Generating AI response..." : "AI response will appear here..."}
                          disabled={isGeneratingDraft}
                          style={{
                            width: '100%',
                            minHeight: '150px',
                            padding: 'var(--space-3)',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius)',
                            backgroundColor: 'var(--bg)',
                            color: 'var(--text)',
                            fontSize: '0.875rem',
                            lineHeight: '1.5',
                            resize: 'vertical',
                            fontFamily: 'inherit'
                          }}
                        />
                        
                        {isGeneratingDraft && (
                          <div
                            style={{
                              position: 'absolute',
                              top: '50%',
                              left: '50%',
                              transform: 'translate(-50%, -50%)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 'var(--space-2)',
                              color: 'var(--text-secondary)'
                            }}
                          >
                            <Loader2 size={20} className="animate-spin" />
                            Generating response...
                          </div>
                        )}
                      </div>
                      
                      {/* Actions */}
                      <div className="flex gap-2">
                        <motion.button
                          className="btn btn-secondary btn-sm cluster-2"
                          onClick={handleCopyDraft}
                          disabled={!aiDraft.trim()}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Copy size={14} />
                          Copy
                        </motion.button>
                        
                        <motion.button
                          className="btn btn-ghost btn-sm cluster-2"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <FileText size={14} />
                          Insert Template
                        </motion.button>
                        
                        <motion.button
                          className="btn btn-primary cluster-2 flex-1"
                          onClick={handleSendReply}
                          disabled={!aiDraft.trim() || sendReplyMutation.isLoading}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          {sendReplyMutation.isLoading ? (
                            <>
                              <Loader2 size={16} className="animate-spin" />
                              Sending...
                            </>
                          ) : (
                            <>
                              <Send size={16} />
                              Send Reply
                            </>
                          )}
                        </motion.button>
                      </div>
                    </div>

                    {/* Recommended Next Steps */}
                    {nextSteps.length > 0 && (
                      <div className="stack-3">
                        <h4>Recommended Next Steps</h4>
                        <div className="stack-2">
                          {nextSteps.map(step => (
                            <motion.div
                              key={step.id}
                              className="flex items-center gap-3 cursor-pointer"
                              onClick={() => toggleNextStep(step.id)}
                              whileHover={{ x: 2 }}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.3, delay: step.id * 0.1 }}
                            >
                              {step.completed ? (
                                <CheckSquare size={16} style={{ color: 'var(--success)' }} />
                              ) : (
                                <Square size={16} style={{ color: 'var(--muted)' }} />
                              )}
                              <span 
                                className={step.completed ? 'muted' : 'subtle'}
                                style={{ 
                                  textDecoration: step.completed ? 'line-through' : 'none',
                                  flex: 1
                                }}
                              >
                                {step.text}
                              </span>
                            </motion.div>
                          ))}
                        </div>
                      </div>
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

export default CustomerSupport;