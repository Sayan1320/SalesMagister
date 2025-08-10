/**
 * Perplexity AI Service - Handles all interactions with Perplexity API
 * Provides intelligent capabilities for lead qualification, support responses, and supply chain analysis
 */

import axios from 'axios';
import { PERPLEXITY_CONFIG, validatePerplexityConfig } from '../config/perplexity.js';

class PerplexityService {
  constructor() {
    try {
      validatePerplexityConfig();
      this.isConfigured = true;
      this.requestCounts = {
        perMinute: 0,
        perHour: 0,
        lastMinuteReset: Date.now(),
        lastHourReset: Date.now()
      };
      
      // Configure axios instance
      this.axiosInstance = axios.create({
        baseURL: PERPLEXITY_CONFIG.baseUrl,
        headers: {
          'Authorization': `Bearer ${PERPLEXITY_CONFIG.apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000 // 30 seconds timeout
      });
    } catch (error) {
      console.warn('Perplexity service not configured:', error.message);
      this.isConfigured = false;
    }
  }

  /**
   * Check if service is available and within rate limits
   */
  isAvailable() {
    if (!this.isConfigured) return false;
    
    // Reset counters if needed
    const now = Date.now();
    if (now - this.requestCounts.lastMinuteReset > 60000) {
      this.requestCounts.perMinute = 0;
      this.requestCounts.lastMinuteReset = now;
    }
    if (now - this.requestCounts.lastHourReset > 3600000) {
      this.requestCounts.perHour = 0;
      this.requestCounts.lastHourReset = now;
    }
    
    // Check rate limits
    return (
      this.requestCounts.perMinute < PERPLEXITY_CONFIG.rateLimits.requestsPerMinute &&
      this.requestCounts.perHour < PERPLEXITY_CONFIG.rateLimits.requestsPerHour
    );
  }

  /**
   * Make a request to Perplexity API with retry logic
   */
  async makeRequest(messages, settings = {}) {
    if (!this.isAvailable()) {
      throw new Error('Perplexity service not available or rate limited');
    }

    const requestPayload = {
      model: settings.model || PERPLEXITY_CONFIG.models.balanced,
      messages: messages,
      temperature: settings.temperature || 0.4,
      max_tokens: settings.max_tokens || 1000,
      top_p: settings.top_p || 0.9,
      stream: false
    };

    let lastError = null;
    
    for (let attempt = 1; attempt <= PERPLEXITY_CONFIG.rateLimits.retryAttempts; attempt++) {
      try {
        console.log(`🤖 Making Perplexity API request (attempt ${attempt}/${PERPLEXITY_CONFIG.rateLimits.retryAttempts})`);
        
        const response = await this.axiosInstance.post('/chat/completions', requestPayload);

        if (!response.data || !response.data.choices || !response.data.choices[0]) {
          throw new Error('Invalid response format from Perplexity API');
        }

        const content = response.data.choices[0].message.content;
        
        // Update request counters
        this.requestCounts.perMinute++;
        this.requestCounts.perHour++;
        
        console.log('✅ Perplexity API request successful');
        return content;
        
      } catch (error) {
        lastError = error;
        const errorMessage = error.response?.data?.error?.message || error.message;
        const errorStatus = error.response?.status;
        const errorData = error.response?.data;
        
        console.warn(`❌ Perplexity API request failed (attempt ${attempt}):`, {
          message: errorMessage,
          status: errorStatus,
          data: errorData,
          requestPayload: requestPayload
        });
        
        if (attempt < PERPLEXITY_CONFIG.rateLimits.retryAttempts) {
          const delay = PERPLEXITY_CONFIG.rateLimits.retryDelay * attempt;
          console.log(`⏳ Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    throw lastError;
  }

  /**
   * Lead Qualification using Perplexity AI
   */
  async qualifyLead(leadData) {
    if (!this.isAvailable()) {
      throw new Error('Perplexity service not available - falling back to basic qualification');
    }

    const settings = PERPLEXITY_CONFIG.agentSettings.leadAgent;
    const leadInfo = JSON.stringify(leadData, null, 2);
    
    const messages = [
      {
        role: 'system',
        content: settings.systemPrompt + `\n\nProvide your response in JSON format with these exact fields:
        {
          "score": <number 0-100>,
          "decision": "<QUALIFY|NURTURE|DROP>",
          "budgetFit": "<High|Medium|Low>",
          "authority": "<Decision Maker|Influencer|End User>",
          "need": "<Critical|High|Moderate|Low>",
          "timeline": "<Immediate|1-2 months|3-6 months|6+ months>",
          "recommendation": "<brief recommendation text>",
          "reasons": ["<reason 1>", "<reason 2>", "<reason 3>"],
          "nextSteps": ["<step 1>", "<step 2>", "<step 3>"]
        }`
      },
      {
        role: 'user',
        content: `Please analyze this lead and provide qualification assessment:\n\n${leadInfo}`
      }
    ];

    try {
      const response = await this.makeRequest(messages, settings);
      
      console.log('🔍 Raw Perplexity response:', response);
      
      // Parse the JSON response
      const cleanResponse = response.replace(/```json|```/g, '').trim();
      console.log('🔍 Cleaned response:', cleanResponse);
      
      let parsed;
      try {
        parsed = JSON.parse(cleanResponse);
      } catch (parseError) {
        console.warn('⚠️ Failed to parse JSON, attempting to extract JSON from response:', parseError);
        // Try to extract JSON from within the response
        const jsonMatch = cleanResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsed = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('No valid JSON found in response: ' + cleanResponse);
        }
      }
      
      console.log('✅ Parsed Perplexity lead analysis:', parsed);
      
      // Validate and return structured data
      return {
        score: parsed.score || 50,
        decision: parsed.decision || 'NURTURE',
        budgetFit: parsed.budgetFit || 'Medium',
        authority: parsed.authority || 'Unknown',
        need: parsed.need || 'Moderate',
        timeline: parsed.timeline || '3-6 months',
        recommendation: parsed.recommendation || 'Standard qualification process',
        reasons: parsed.reasons || ['Basic lead analysis completed'],
        nextSteps: parsed.nextSteps || ['Follow up with lead', 'Send additional information']
      };
    } catch (error) {
      console.error('❌ Perplexity lead qualification failed:', error);
      throw error;
    }
  }

  /**
   * Generate Support Response using Perplexity AI
   */
  async generateSupportResponse(ticketData, analysis) {
    if (!this.isAvailable()) {
      throw new Error('Perplexity service not available - falling back to template response');
    }

    const settings = PERPLEXITY_CONFIG.agentSettings.supportAgent;
    const ticketInfo = JSON.stringify({
      ...ticketData,
      analysis: analysis
    }, null, 2);

    const messages = [
      {
        role: 'system',
        content: settings.systemPrompt + `\n\nGenerate a professional customer support response. Include:
        - Proper greeting using customer name
        - Acknowledgment of their specific issue
        - Clear, actionable solutions
        - Professional closing
        - Maintain empathetic but solution-focused tone`
      },
      {
        role: 'user',
        content: `Generate a support response for this ticket:\n\n${ticketInfo}`
      }
    ];

    try {
      const response = await this.makeRequest(messages, settings);
      return response.trim();
    } catch (error) {
      console.error('❌ Perplexity support response generation failed:', error);
      throw error;
    }
  }

  /**
   * Analyze Supply Chain using Perplexity AI
   */
  async analyzeSupplyChain(inventoryData) {
    if (!this.isAvailable()) {
      throw new Error('Perplexity service not available - falling back to basic analysis');
    }

    const settings = PERPLEXITY_CONFIG.agentSettings.supplyAgent;
    const inventoryInfo = JSON.stringify(inventoryData, null, 2);

    const messages = [
      {
        role: 'system',
        content: settings.systemPrompt + `\n\nAnalyze the inventory data and provide recommendations in JSON format:
        {
          "riskLevel": "<critical|high|medium|low>",
          "riskScore": <number 0-100>,
          "needsReorder": <boolean>,
          "recommendedAction": "<string>",
          "recommendations": [
            {
              "action": "<string>",
              "reason": "<string>",
              "priority": "<high|medium|low>",
              "timeframe": "<immediate|within_week|within_month>"
            }
          ],
          "orderRecommendation": {
            "recommended": <boolean>,
            "quantity": <number>,
            "urgency": "<urgent|normal>",
            "reasoning": "<string>"
          }
        }`
      },
      {
        role: 'user',
        content: `Analyze this inventory data and provide supply chain recommendations:\n\n${inventoryInfo}`
      }
    ];

    try {
      const response = await this.makeRequest(messages, settings);
      
      // Parse the JSON response
      const cleanResponse = response.replace(/```json|```/g, '').trim();
      let parsed;
      try {
        parsed = JSON.parse(cleanResponse);
      } catch (parseError) {
        console.warn('⚠️ Failed to parse JSON, attempting to extract JSON from response:', parseError);
        const jsonMatch = cleanResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsed = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('No valid JSON found in response: ' + cleanResponse);
        }
      }
      
      return {
        riskLevel: parsed.riskLevel || 'medium',
        riskScore: parsed.riskScore || 50,
        needsReorder: parsed.needsReorder || false,
        recommendedAction: parsed.recommendedAction || 'Monitor stock levels',
        recommendations: parsed.recommendations || [
          {
            action: 'Continue monitoring',
            reason: 'Stock levels analyzed',
            priority: 'low',
            timeframe: 'within_month'
          }
        ],
        orderRecommendation: parsed.orderRecommendation || null
      };
    } catch (error) {
      console.error('❌ Perplexity supply chain analysis failed:', error);
      throw error;
    }
  }

  /**
   * Get service status and metrics
   */
  getStatus() {
    return {
      configured: this.isConfigured,
      available: this.isAvailable(),
      requestCounts: { ...this.requestCounts },
      rateLimits: PERPLEXITY_CONFIG.rateLimits,
      models: PERPLEXITY_CONFIG.models,
      provider: PERPLEXITY_CONFIG.provider
    };
  }

  /**
   * Test connection to Perplexity API
   */
  async testConnection() {
    if (!this.isConfigured) {
      throw new Error('Perplexity service not configured');
    }

    const messages = [
      {
        role: 'system',
        content: 'You are a helpful assistant.'
      },
      {
        role: 'user',
        content: 'Say "Perplexity API connection successful!" if you receive this message.'
      }
    ];

    try {
      console.log('🔍 Testing Perplexity API connection...');
      console.log('🔍 Using API key:', PERPLEXITY_CONFIG.apiKey.substring(0, 10) + '...');
      console.log('🔍 Using model:', PERPLEXITY_CONFIG.models.fast);
      
      const response = await this.makeRequest(messages, {
        model: PERPLEXITY_CONFIG.models.fast,
        temperature: 0.1,
        max_tokens: 50
      });
      
      return {
        success: true,
        message: response,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('❌ Perplexity connection test failed:', error);
      return {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }
}

// Export singleton instance
export const perplexityService = new PerplexityService();

// Utility functions
export const isPerplexityAvailable = () => perplexityService.isAvailable();
export const getPerplexityStatus = () => perplexityService.getStatus();
