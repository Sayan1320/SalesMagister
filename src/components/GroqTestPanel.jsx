/**
 * Perplexity AI Test Panel - Test and demonstrate the Perplexity AI integration
 */

import React, { useState } from 'react';
import Card from './Card';
import AnimatedButton from './AnimatedButton';
import Badge from './Badge';
import LoadingSpinner from './LoadingSpinner';
import { perplexityService, getPerplexityStatus } from '../services/perplexityService';
import { leadAgent } from '../agents/leadAgent';
import { supportAgent } from '../agents/supportAgent';
import { supplyAgent } from '../agents/supplyAgent';

export function AITestPanel() {
  const [activeTest, setActiveTest] = useState(null);
  const [testResults, setTestResults] = useState({});
  const [aiStatus, setAIStatus] = useState(getPerplexityStatus());
  const [loading, setLoading] = useState(false);

  // Sample test data
  const sampleLead = {
    id: 'test-lead-001',
    name: 'John Smith',
    email: 'john.smith@techcorp.com',
    company: 'TechCorp Industries',
    title: 'CTO',
    source: 'Website',
    budget: 'High',
    timeline: 'Q1 2024',
    employees: 500,
    revenue: '$50M',
    industry: 'Technology',
    phone: '+1-555-0123',
    notes: 'Interested in enterprise solution, has decision-making authority, urgent timeline'
  };

  const sampleTicket = {
    id: 'test-ticket-001',
    subject: 'Cannot access dashboard after recent update',
    customerName: 'Sarah Johnson',
    customerEmail: 'sarah@innovate.com',
    category: 'Technical',
    priority: 'High',
    status: 'Open',
    message: 'Hi, after the recent system update yesterday, I cannot login to my dashboard. I keep getting error code AUTH-401. This is urgent as I need to access client reports for a meeting today. I\'ve tried clearing cache and using different browsers but nothing works. Please help!',
    createdAt: new Date().toISOString()
  };

  const sampleInventoryItem = {
    id: 'test-inv-001',
    sku: 'WIDGET-PRO-X1',
    name: 'Widget Pro X1 Premium',
    category: 'Electronics',
    currentStock: 15,
    reorderPoint: 50,
    maxStock: 200,
    dailyDemand: 8,
    unitCost: 125.50,
    supplier: 'TechSupply Co',
    supplierETA_days: 14,
    lastOrderDate: '2024-01-15',
    seasonality: 'High demand in Q4',
    backorders: 5,
    avgMonthlyUsage: 240
  };

  const runTest = async (testType) => {
    setActiveTest(testType);
    setLoading(true);
    
    try {
      let result = null;
      
      switch (testType) {
        case 'connection':
          result = await perplexityService.testConnection();
          break;
          
        case 'lead':
          console.log('🎯 Testing Lead Agent with Perplexity...');
          result = await leadAgent.qualifyLead(sampleLead);
          break;
          
        case 'support':
          console.log('💬 Testing Support Agent with Perplexity...');
          result = await supportAgent.draftSupportReply(sampleTicket);
          break;
          
        case 'supply':
          console.log('📦 Testing Supply Agent with Perplexity...');
          result = await supplyAgent.analyzeInventory(sampleInventoryItem);
          break;
          
        default:
          throw new Error('Unknown test type');
      }
      
      console.log('🔍 Setting test result with key:', testType, 'and result:', result);
      setTestResults(prev => ({ ...prev, [testType]: result }));
      
    } catch (error) {
      console.error(`Test ${testType} failed:`, error);
      const errorResult = { 
        error: error.message,
        timestamp: new Date().toISOString()
      };
      console.log('🔍 Setting error result with key:', testType, 'and error:', errorResult);
      setTestResults(prev => ({ ...prev, [testType]: errorResult }));
    } finally {
      setLoading(false);
      setActiveTest(null);
      
      // Update status
      setAIStatus(getPerplexityStatus());
    }
  };

  const renderTestResult = (testType, result) => {
    if (!result) return null;
    
    if (result.error) {
      return (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <h4 className="text-red-800 font-semibold">❌ Test Failed</h4>
          <p className="text-red-600 mt-1">{result.error}</p>
          <p className="text-xs text-red-500 mt-2">
            Time: {new Date(result.timestamp).toLocaleTimeString()}
          </p>
        </div>
      );
    }

    switch (testType) {
      case 'connection':
        return (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <h4 className="text-green-800 font-semibold">✅ Connection Success</h4>
            <p className="text-green-600 mt-1">{result.message}</p>
            <p className="text-xs text-green-500 mt-2">
              Time: {new Date(result.timestamp).toLocaleTimeString()}
            </p>
          </div>
        );
        
      case 'lead':
        return (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-blue-800 font-semibold">🎯 Lead Qualification Result</h4>
              <Badge variant={result.aiPowered ? 'success' : 'warning'}>
                {result.aiPowered ? '🤖 AI-Powered' : '📊 Basic Calc'}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><strong>Score:</strong> {result.score}/100</div>
              <div><strong>Decision:</strong> {result.decision}</div>
              <div><strong>Budget Fit:</strong> {result.budgetFit}</div>
              <div><strong>Authority:</strong> {result.authority}</div>
              <div><strong>Need:</strong> {result.need}</div>
              <div><strong>Timeline:</strong> {result.timeline}</div>
            </div>
            <div className="mt-2">
              <strong>Recommendation:</strong>
              <p className="text-sm text-gray-600 mt-1">{result.recommendation}</p>
            </div>
            {result.reasons && (
              <div className="mt-2">
                <strong>Reasons:</strong>
                <ul className="text-sm text-gray-600 ml-4 list-disc">
                  {result.reasons.map((reason, idx) => (
                    <li key={idx}>{reason}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
        
      case 'support':
        return (
          <div className="mt-4 p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-purple-800 font-semibold">💬 Support Response</h4>
              <Badge variant={result.aiPowered ? 'success' : 'warning'}>
                {result.aiPowered ? '🤖 AI-Generated' : '📝 Template'}
              </Badge>
            </div>
            <div className="text-sm mb-2">
              <span className="font-semibold">Intent:</span> {result.analysisDetails?.intent} | 
              <span className="font-semibold"> Sentiment:</span> {result.sentiment} | 
              <span className="font-semibold"> Urgency:</span> {result.urgency}
            </div>
            <div className="bg-white p-3 rounded border text-sm whitespace-pre-wrap">
              {result.suggestedResponse}
            </div>
          </div>
        );
        
      case 'supply':
        return (
          <div className="mt-4 p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-orange-800 font-semibold">📦 Supply Chain Analysis</h4>
              <Badge variant={result.aiPowered ? 'success' : 'warning'}>
                {result.aiPowered ? '🤖 AI-Analysis' : '📊 Basic Calc'}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm mb-3">
              <div><strong>Risk Level:</strong> {result.riskLevel}</div>
              <div><strong>Risk Score:</strong> {result.riskScore}/100</div>
              <div><strong>Days of Supply:</strong> {Math.round(result.daysOfSupply)}</div>
              <div><strong>Needs Reorder:</strong> {result.needsReorder ? 'Yes' : 'No'}</div>
            </div>
            {result.recommendations && (
              <div>
                <strong>Recommendations:</strong>
                <ul className="text-sm text-gray-600 mt-1 space-y-1">
                  {result.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <Badge variant={rec.priority === 'high' ? 'danger' : rec.priority === 'medium' ? 'warning' : 'neutral'}>
                        {rec.priority}
                      </Badge>
                      <span>{rec.action}: {rec.reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
        
      default:
        return (
          <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <pre className="text-sm overflow-auto max-h-60">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        );
    }
  };

  return (
    <Card className="max-w-4xl mx-auto">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">🤖 Perplexity AI Test Panel</h2>
          <div className="flex items-center gap-2">
            <Badge variant={aiStatus.configured ? 'success' : 'danger'}>
              {aiStatus.configured ? '✅ Configured' : '❌ Not Configured'}
            </Badge>
            <Badge variant={aiStatus.available ? 'success' : 'warning'}>
              {aiStatus.available ? '🟢 Available' : '🟡 Limited'}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="space-y-2">
            <h3 className="font-semibold text-gray-800">API Status</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <div>Requests/min: {aiStatus.requestCounts.perMinute}/{aiStatus.rateLimits.requestsPerMinute}</div>
              <div>Requests/hour: {aiStatus.requestCounts.perHour}/{aiStatus.rateLimits.requestsPerHour}</div>
            </div>
          </div>
          
          <div className="space-y-2">
            <h3 className="font-semibold text-gray-800">Available Models</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <div>Fast: {aiStatus.models.fast}</div>
              <div>Balanced: {aiStatus.models.balanced}</div>
              <div>Advanced: {aiStatus.models.advanced}</div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">Test Perplexity AI Agents</h3>
            <AnimatedButton
              onClick={() => {
                console.log('🔄 Clearing test results');
                setTestResults({});
              }}
              variant="secondary"
              className="text-sm"
            >
              Clear Results
            </AnimatedButton>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <AnimatedButton
              onClick={() => runTest('connection')}
              disabled={loading}
              variant="secondary"
              className="flex items-center justify-center gap-2"
            >
              {loading && activeTest === 'connection' ? <LoadingSpinner size="small" /> : '🔗'}
              Test Connection
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => runTest('lead')}
              disabled={loading}
              variant="secondary"
              className="flex items-center justify-center gap-2"
            >
              {loading && activeTest === 'lead' ? <LoadingSpinner size="small" /> : '🎯'}
              Lead Agent
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => runTest('support')}
              disabled={loading}
              variant="secondary"
              className="flex items-center justify-center gap-2"
            >
              {loading && activeTest === 'support' ? <LoadingSpinner size="small" /> : '💬'}
              Support Agent
            </AnimatedButton>
            
            <AnimatedButton
              onClick={() => runTest('supply')}
              disabled={loading}
              variant="secondary"
              className="flex items-center justify-center gap-2"
            >
              {loading && activeTest === 'supply' ? <LoadingSpinner size="small" /> : '📦'}
              Supply Agent
            </AnimatedButton>
          </div>

          {/* Test Results */}
          <div className="space-y-4">
            {Object.entries(testResults).map(([testKey, result]) => {
              console.log('🔍 Processing testKey:', testKey, 'type:', typeof testKey);
              // Safety check for undefined testKey
              if (!testKey || typeof testKey !== 'string') {
                console.error('Invalid testKey:', testKey);
                return null;
              }
              
              // Safety check for result
              if (!result) {
                console.error('Invalid result for testKey:', testKey);
                return null;
              }
              
              return (
                <div key={testKey} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-gray-700">
                      {testKey.charAt(0).toUpperCase() + testKey.slice(1)} Test Result
                    </h4>
                  </div>
                  {renderTestResult(testKey, result)}
                </div>
              );
            }).filter(Boolean)}
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="text-sm text-gray-500">
            <p className="mb-2"><strong>Note:</strong> This panel tests the Perplexity AI integration with all AI agents.</p>
            <p>🤖 <strong>AI-Powered</strong> responses use Perplexity AI for intelligent analysis.</p>
            <p>📊 <strong>Basic/Template</strong> responses use fallback calculations when Perplexity is unavailable.</p>
          </div>
        </div>
      </div>
    </Card>
  );
}