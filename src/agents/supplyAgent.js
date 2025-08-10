import { useInventoryStore } from '../store/inventorySlice';
import { daysOfSupply, reorderNeeded, supplyRiskScore } from '../services/calculations';
import { perplexityService } from '../services/perplexityService.js';

/**
 * Supply Agent - Monitors inventory levels and manages supply chain alerts
 */
export class SupplyAgent {
  constructor() {
    this.name = 'supplyAgent';
    this.isActive = false;
    this.eventHandlers = new Map();
    this.monitoringInterval = null;
    this.setupEventHandlers();
  }
  
  /**
   * Setup event handlers for inventory-related events
   */
  setupEventHandlers() {
    this.eventHandlers.set('inventory.changed', this.handleInventoryChanged.bind(this));
    this.eventHandlers.set('inventory.tick', this.handleInventoryTick.bind(this));
  }
  
  /**
   * Handle inventory changed event
   * @param {Object} event - Event object
   */
  async handleInventoryChanged(event) {
    const { sku } = event.payload;
    const inventoryStore = useInventoryStore.getState();
    const item = (inventoryStore.items || []).find(i => i.sku === sku);
    
    if (!item) return;
    
    // Check if item needs reordering
    if (reorderNeeded(item)) {
      inventoryStore.raiseSupplyAlert(sku);
    }
  }
  
  /**
   * Handle periodic inventory tick
   */
  async handleInventoryTick() {
    this.performInventoryCheck();
  }
  
  /**
   * Start the agent
   */
  start() {
    this.isActive = true;
    console.log('Supply Agent started');
    
    // Start periodic monitoring
    this.monitoringInterval = setInterval(() => {
      if (this.isActive) {
        this.performInventoryCheck();
      }
    }, 30000); // Check every 30 seconds
  }
  
  /**
   * Stop the agent
   */
  stop() {
    this.isActive = false;
    
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
    
    console.log('Supply Agent stopped');
  }
  
  /**
   * Perform comprehensive inventory check
   */
  performInventoryCheck() {
    const inventoryStore = useInventoryStore.getState();
    const items = inventoryStore.items || [];
    
    let alertsGenerated = 0;
    
    items.forEach(item => {
      // Check reorder needs
      if (reorderNeeded(item)) {
        const riskScore = supplyRiskScore(item);
        
        // Only generate alert for high-risk items to avoid spam
        if (riskScore >= 60) {
          inventoryStore.raiseSupplyAlert(item.sku);
          alertsGenerated++;
        }
      }
    });
    
    if (alertsGenerated > 0) {
      console.log(`Supply Agent generated ${alertsGenerated} alerts`);
    }
  }
  
  /**
   * Analyze inventory item using AI-powered analysis
   * @param {Object} item - Inventory item
   * @returns {Object} Analysis result
   */
  async analyzeInventory(item) {
    if (!item) return null;
    
    console.log('📦 Supply Agent: Starting AI-powered analysis for item:', item.sku || item.id);
    
    // Calculate basic metrics first (always needed for fallback)
    const dos = daysOfSupply(item);
    const basicRiskScore = supplyRiskScore(item);
    const needsReorder = reorderNeeded(item);
    
    let analysis;
    let aiPowered = false;
    let analysisMethod = 'basic-calculation';
    let fallbackReason = null;
    
    try {
      // Try Perplexity AI-powered analysis first
      if (perplexityService.isAvailable()) {
        console.log('🤖 Using Perplexity AI for advanced supply chain analysis');
        
        const aiAnalysis = await perplexityService.analyzeSupplyChain(item);
        
        analysis = {
          daysOfSupply: dos, // Keep calculated value
          riskScore: aiAnalysis.riskScore,
          riskLevel: aiAnalysis.riskLevel,
          needsReorder: aiAnalysis.needsReorder,
          recommendations: aiAnalysis.recommendations,
          orderRecommendation: aiAnalysis.orderRecommendation,
          recommendedAction: aiAnalysis.recommendedAction
        };
        
        aiPowered = true;
        analysisMethod = 'perplexity-ai';
        
        console.log('✅ Perplexity analysis completed');
        
      } else {
        throw new Error('Perplexity service not available');
      }
    } catch (error) {
      console.warn('⚠️ Perplexity analysis failed, falling back to basic calculation:', error.message);
      
      // Fallback to basic analysis
      analysis = await this.basicAnalyzeInventory(item, dos, basicRiskScore, needsReorder);
      
      aiPowered = false;
      analysisMethod = 'basic-calculation';
      fallbackReason = error.message;
    }
    
    // Add metadata
    analysis.aiPowered = aiPowered;
    analysis.analysisMethod = analysisMethod;
    analysis.fallbackReason = fallbackReason;
    analysis.timestamp = new Date().toISOString();
    analysis.itemDetails = {
      sku: item.sku,
      name: item.name,
      currentStock: item.currentStock || item.stock,
      reorderPoint: item.reorderPoint
    };
    
    return analysis;
  }

  /**
   * Basic inventory analysis using calculations
   * @param {Object} item - Inventory item
   * @param {number} dos - Days of supply
   * @param {number} riskScore - Risk score
   * @param {boolean} needsReorder - Whether reorder is needed
   * @returns {Object} Basic analysis result
   */
  async basicAnalyzeInventory(item, dos, riskScore, needsReorder) {
    // Generate basic recommendations
    const recommendations = [];
    
    if (needsReorder) {
      recommendations.push({
        action: 'Generate Purchase Order',
        reason: `Stock level (${item.currentStock || item.stock}) is below reorder point (${item.reorderPoint})`,
        priority: riskScore > 80 ? 'high' : 'medium',
        timeframe: riskScore > 80 ? 'immediate' : 'within_week'
      });
    }
    
    if (dos < 7) {
      recommendations.push({
        action: 'Expedite Delivery',
        reason: `Only ${dos} days of supply remaining`,
        priority: 'high',
        timeframe: 'immediate'
      });
    }
    
    if (item.backorders && item.backorders > 0) {
      recommendations.push({
        action: 'Customer Communication',
        reason: `${item.backorders} units backordered`,
        priority: 'medium',
        timeframe: 'within_week'
      });
    }
    
    if (riskScore < 30 && !needsReorder) {
      recommendations.push({
        action: 'Stock Level Optimal',
        reason: 'Current stock levels are within acceptable range',
        priority: 'low',
        timeframe: 'within_month'
      });
    }
    
    return {
      daysOfSupply: dos,
      riskScore,
      riskLevel: riskScore > 80 ? 'critical' : riskScore > 60 ? 'high' : riskScore > 30 ? 'medium' : 'low',
      needsReorder,
      recommendations,
      recommendedAction: needsReorder ? 'Generate purchase order' : 'Monitor stock levels',
      orderRecommendation: needsReorder ? {
        recommended: true,
        quantity: Math.max(
          item.reorderPoint * 2 - (item.currentStock || item.stock),
          (item.dailyDemand || 1) * (item.supplierETA_days || 14)
        ),
        urgency: riskScore > 80 ? 'urgent' : 'normal',
        reasoning: `Calculated based on reorder point and lead time`
      } : null
    };
  }
  
  /**
   * Get agent statistics
   * @returns {Object} Agent stats
   */
  getStats() {
    const inventoryStore = useInventoryStore.getState();
    const items = inventoryStore.items || []; // Fix: use 'items' property and provide fallback
    const lowStockItems = items.filter(item => item.status === 'critical' || item.status === 'low');
    
    return {
      active: this.isActive,
      processed: items.length,
      monitored: items.length,
      alerts: lowStockItems.length,
      efficiency: Math.round((1 - (lowStockItems.length / Math.max(items.length, 1))) * 100)
    };
  }
}

// Export singleton instance
export const supplyAgent = new SupplyAgent();