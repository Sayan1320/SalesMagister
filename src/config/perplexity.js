// Perplexity AI API Configuration
export const PERPLEXITY_CONFIG = {
  // API Configuration
  apiKey: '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',
  baseUrl: 'https://api.perplexity.ai',
  provider: 'perplexity',
  
  // Model Configuration
  models: {
    // Fast model for quick responses
    fast: 'sonar',
    // Balanced model for standard tasks (default)
    balanced: 'sonar', 
    // Best model for complex tasks
    advanced: 'sonar'
  },
  
  // Default settings for different agent types
  agentSettings: {
    leadAgent: {
      model: 'sonar',
      temperature: 0.3,
      max_tokens: 1000,
      top_p: 0.9,
      systemPrompt: `You are an expert lead qualification specialist for a B2B sales team. Analyze lead data and provide qualification scores, recommendations, and next steps. Be analytical, data-driven, and focused on sales outcomes.`
    },
    supportAgent: {
      model: 'sonar',
      temperature: 0.4,
      max_tokens: 1500,
      top_p: 0.9,
      systemPrompt: `You are a professional customer support specialist. Generate helpful, empathetic, and solution-focused responses to customer inquiries. Always maintain a professional tone and provide actionable solutions.`
    },
    supplyAgent: {
      model: 'sonar',
      temperature: 0.2,
      max_tokens: 1200,
      top_p: 0.8,
      systemPrompt: `You are a supply chain management expert. Analyze inventory data and provide strategic recommendations for stock optimization, reordering, and risk mitigation. Focus on data-driven insights and actionable recommendations.`
    }
  },
  
  // Rate limiting and error handling
  rateLimits: {
    requestsPerMinute: 60,
    requestsPerHour: 1000,
    retryAttempts: 3,
    retryDelay: 1000
  }
};

// Validation function
export const validatePerplexityConfig = () => {
  if (!PERPLEXITY_CONFIG.apiKey) {
    throw new Error('Perplexity API key is required');
  }
  
  if (!PERPLEXITY_CONFIG.apiKey.startsWith('pplx-')) {
    console.warn('Perplexity API key format may be invalid - should start with "pplx-"');
  }
  
  return true;
};

// Environment-based configuration override
if (typeof process !== 'undefined' && process.env) {
  if (process.env.REACT_APP_PERPLEXITY_API_KEY) {
    PERPLEXITY_CONFIG.apiKey = process.env.REACT_APP_PERPLEXITY_API_KEY;
  }
  
  if (process.env.REACT_APP_PERPLEXITY_MODEL) {
    PERPLEXITY_CONFIG.defaultModel = process.env.REACT_APP_PERPLEXITY_MODEL;
  }
}
