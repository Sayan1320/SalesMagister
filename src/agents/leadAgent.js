import { useLeadsStore } from '../store/leadsSlice';
import { useOrchestrationStore } from '../store/orchestrationSlice';
import { leadScore } from '../services/calculations';
import { perplexityService } from '../services/perplexityService';

/**
 * Lead Agent - Handles lead qualification and scoring
 */
export class LeadAgent {
  constructor() {
    this.name = 'leadAgent';
    this.isActive = false;
    this.eventHandlers = new Map();
    this.setupEventHandlers();
  }
  
  /**
   * Setup event handlers for lead-related events
   */
  setupEventHandlers() {
    this.eventHandlers.set('lead.created', this.handleLeadCreated.bind(this));
    this.eventHandlers.set('lead.updated', this.handleLeadUpdated.bind(this));
  }
  
  /**
   * Handle lead created event
   * @param {Object} event - Event object
   */
  async handleLeadCreated(event) {
    const { leadId } = event.payload;
    const leadsStore = useLeadsStore.getState();
    const lead = leadsStore.leads.find(l => l.id === leadId);
    
    if (!lead) return;
    
    // Calculate initial score
    const score = leadScore(lead);
    
    // Update lead with calculated score
    leadsStore.updateLead(leadId, { score });
    
    // Check if lead qualifies
    if (score >= 70) {
      this.emitLeadQualified(lead, score);
    }
  }
  
  /**
   * Handle lead updated event
   * @param {Object} event - Event object
   */
  async handleLeadUpdated(event) {
    const { leadId } = event.payload;
    const leadsStore = useLeadsStore.getState();
    const lead = leadsStore.leads.find(l => l.id === leadId);
    
    if (!lead) return;
    
    // Recalculate score
    const newScore = leadScore(lead);
    const oldScore = lead.score || 0;
    
    // Update score if changed
    if (newScore !== oldScore) {
      leadsStore.updateLead(leadId, { score: newScore });
      
      // Check for qualification threshold
      if (newScore >= 70 && oldScore < 70) {
        this.emitLeadQualified(lead, newScore);
      }
    }
  }
  
  /**
   * Start the agent
   */
  start() {
    this.isActive = true;
    console.log('Lead Agent started');
  }
  
  /**
   * Stop the agent
   */
  stop() {
    this.isActive = false;
    console.log('Lead Agent stopped');
  }
  
  /**
   * Manually qualify a lead using AI-powered analysis
   * @param {string|Object} leadIdOrData - Lead ID or lead data object
   * @returns {Object} Qualification result
   */
  async qualifyLead(leadIdOrData) {
    const leadsStore = useLeadsStore.getState();
    
    // Handle both leadId (string) and leadData (object)
    const leadId = typeof leadIdOrData === 'string' ? leadIdOrData : leadIdOrData.id;
    
    // Get lead data
    let leadData;
    if (typeof leadIdOrData === 'object') {
      leadData = leadIdOrData;
    } else {
      leadData = leadsStore.leads.find(l => l.id === leadId);
    }
    
    if (!leadData) {
      throw new Error(`Lead with ID ${leadId} not found`);
    }
    
    console.log('🎯 Lead Agent: Starting AI-powered qualification for lead:', leadId);
    
    let result;
    
    try {
      // Try Perplexity AI-powered qualification first
      if (perplexityService.isAvailable()) {
        console.log('🤖 Using Perplexity AI for advanced lead qualification');
        
        result = await perplexityService.qualifyLead(leadData);
        
        // Add AI-powered flag and timestamp
        result.aiPowered = true;
        result.qualificationMethod = 'perplexity-ai';
        result.timestamp = new Date().toISOString();
        
        console.log('✅ Perplexity qualification completed:', result);
        
      } else {
        throw new Error('Perplexity service not available');
      }
    } catch (error) {
      console.warn('⚠️ Perplexity qualification failed, falling back to basic calculation:', error.message);
      
      // Fallback to basic calculation
      result = await this.basicQualifyLead(leadData);
      
      result.aiPowered = false;
      result.qualificationMethod = 'basic-calculation';
      result.fallbackReason = error.message;
      result.timestamp = new Date().toISOString();
    }
    
    // Update lead with qualification result
    if (result) {
      leadsStore.updateLead(leadId, { 
        score: result.score,
        qualificationResult: result,
        lastQualified: new Date().toISOString()
      });
      
      // Emit qualified event if lead qualifies
      if (result.decision === 'QUALIFY' || result.score >= 70) {
        const lead = leadsStore.leads.find(l => l.id === leadId);
        if (lead) {
          this.emitLeadQualified(lead, result.score);
        }
      }
    }
    
    return result;
  }

  /**
   * Basic lead qualification using calculations
   * @param {Object} leadData - Lead data
   * @returns {Object} Basic qualification result
   */
  async basicQualifyLead(leadData) {
    // Use the store's basic qualification logic
    const leadsStore = useLeadsStore.getState();
    const storeResult = await leadsStore.qualifyLead(leadData.id);
    
    if (storeResult) {
      return storeResult;
    }
    
    // If store method fails, use calculations service
    const score = leadScore(leadData);
    const decision = score >= 70 ? 'QUALIFY' : score >= 40 ? 'NURTURE' : 'DROP';
    
    return {
      score,
      decision,
      budgetFit: score >= 70 ? 'High' : score >= 40 ? 'Medium' : 'Low',
      authority: 'Unknown',
      need: score >= 70 ? 'High' : score >= 40 ? 'Moderate' : 'Low',
      timeline: score >= 70 ? '1-2 months' : '3-6 months',
      recommendation: score >= 70 ? 
        'High priority lead - recommend immediate follow-up' : 
        score >= 40 ? 
        'Moderate priority - nurture campaign recommended' : 
        'Low priority - add to long-term nurture sequence',
      reasons: [`Basic qualification with score: ${score}`],
      nextSteps: score >= 70 ? 
        ['Schedule demo call', 'Send pricing information', 'Connect with sales team'] :
        ['Add to email nurture campaign', 'Send educational content', 'Schedule follow-up in 30 days'],
      aiPowered: false,
      qualificationMethod: 'basic-calculation',
      timestamp: new Date().toISOString()
    };
  }
  
  /**
   * Emit lead qualified event
   * @param {Object} lead - Lead object
   * @param {number} score - Lead score
   */
  emitLeadQualified(lead, score) {
    const orchestrationStore = useOrchestrationStore.getState();
    
    orchestrationStore.emit('lead.qualified', {
      leadId: lead.id,
      leadName: lead.name,
      company: lead.company,
      score,
      qualificationTime: new Date().toISOString()
    }, this.name);
  }
  
  /**
   * Get agent statistics
   * @returns {Object} Agent stats
   */
  getStats() {
    const leadsStore = useLeadsStore.getState();
    const leads = leadsStore.leads;
    const qualifiedLeads = leads.filter(lead => lead.stage === 'Qualified' || lead.stage === 'Won');
    
    return {
      active: this.isActive,
      processed: leads.filter(l => l.score !== null).length,
      qualified: qualifiedLeads.length,
      avgScore: leads.length > 0 ? Math.round(leads.reduce((sum, lead) => sum + (lead.score || 0), 0) / leads.length) : 0
    };
  }
}

// Export singleton instance
export const leadAgent = new LeadAgent();