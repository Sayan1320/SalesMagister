# SALESMAGISTER - Usage Guide

## Overview

SALESMAGISTER is an AI-powered sales management and automation platform that helps businesses streamline their sales processes through intelligent lead qualification, customer support automation, and supply chain management. The platform integrates with Perplexity AI to provide intelligent insights and automated responses.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation & Setup

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd Sales-Magister-main
   npm install
   ```

2. **Configure AI Integration**
   - Update your Perplexity API key in `src/config/perplexity.js`
   - Default configuration uses Perplexity's `sonar` model

3. **Start the Application**
   ```bash
   npm start
   ```
   - Application will open at `http://localhost:3000`

## 📊 Core Features

### 1. Dashboard
**Purpose**: Central command center for monitoring all business automation agents

**Key Metrics Displayed:**
- Total leads and conversion rates
- Active support tickets and SLA compliance  
- Inventory alerts and fill rates
- Average lead scores and handle times
- Real-time agent status indicators

**Usage:**
- View KPI cards with live data
- Monitor agent performance and availability
- Access quick navigation to all modules
- Track overall business health metrics

### 2. Lead Qualifier
**Purpose**: AI-powered lead qualification and scoring system

**Features:**
- **Smart Lead Scoring**: Automatic scoring based on multiple criteria
- **Lead Categorization**: Filter by status (New, Contacted, Qualified)  
- **AI Analysis**: Perplexity AI provides qualification recommendations
- **Contact Management**: Complete lead information and communication history
- **Batch Processing**: Qualify multiple leads efficiently

**How to Use:**
1. **View Leads**: Browse all leads in the left panel with scores and status
2. **Select Lead**: Click on any lead to view detailed information
3. **AI Qualification**: Click "QUALIFY LEAD" for AI-powered analysis
4. **Review Results**: Get qualification score, decision, and reasoning
5. **Take Action**: Follow AI recommendations for next steps

**Lead Information Displayed:**
- Lead score (0-100) with color coding
- Contact details (name, company, email, phone)
- Budget range and purchase intent level
- Lead source and last activity
- Current status and qualification stage

### 3. Customer Support
**Purpose**: AI-enhanced ticket management and response automation

**Features:**
- **Intelligent Ticketing**: Organize tickets by priority and status
- **AI Response Generation**: Auto-generate responses using Perplexity AI
- **Sentiment Analysis**: Understand customer emotions and urgency
- **SLA Tracking**: Monitor response times and escalation needs
- **Template Library**: Quick access to pre-written responses

**How to Use:**
1. **Browse Tickets**: View all tickets with priority and status indicators
2. **Select Ticket**: Click on ticket to see full details and customer info
3. **AI Response**: System auto-generates contextual responses
4. **Review & Edit**: Modify AI-generated response as needed
5. **Send Reply**: Deploy response to customer
6. **Track Progress**: Monitor resolution status and follow-up actions

**Ticket Information Displayed:**
- Customer details and contact information
- Ticket age, priority level, and category
- Assignee and CSAT scores (when available)
- Message preview and full conversation history
- AI-powered sentiment and urgency analysis

### 4. Supply Chain Monitor
**Purpose**: Intelligent inventory management and supply chain optimization

**Features:**
- **Real-time Inventory**: Track stock levels and capacity utilization
- **Smart Alerts**: Get notified about low stock and critical shortages
- **AI Analysis**: Perplexity AI provides supply chain insights
- **Demand Forecasting**: Predict inventory needs and reorder points
- **Supplier Integration**: Track supplier performance and delivery times

**How to Use:**
1. **Monitor Inventory**: View all items with current/max stock ratios
2. **Filter by Status**: Focus on critical, low stock, or good inventory
3. **Analyze Items**: Click "Analyze" for AI-powered insights
4. **Review Recommendations**: Get restocking suggestions and priorities
5. **Take Action**: Generate purchase orders and supplier communications

**Inventory Data Displayed:**
- Current stock vs maximum capacity (e.g., "25/532")
- Status indicators (Critical, Low Stock, Good)
- SKU, category, and supplier information  
- Reorder points and demand forecasting
- Cost analysis and turnover rates

## 🤖 AI Agent Capabilities

### Perplexity AI Integration
The platform uses Perplexity AI's `sonar` model for intelligent automation:

**Lead Agent Functions:**
- Qualification scoring based on multiple criteria
- Lead prioritization recommendations
- Next-step action suggestions
- Conversion probability analysis

**Support Agent Functions:**
- Automatic response generation
- Sentiment and urgency detection  
- Escalation recommendations
- Customer satisfaction prediction

**Supply Agent Functions:**
- Inventory level optimization
- Demand forecasting and planning
- Supplier performance analysis
- Cost optimization recommendations

### AI Test Panel
**Purpose**: Test and validate AI agent functionality

**Access**: Navigate to `/groq-test` or use the "AI Test Panel" link

**Available Tests:**
- **Connection Test**: Verify Perplexity API connectivity
- **Lead Test**: Test lead qualification with sample data
- **Support Test**: Test response generation capabilities  
- **Supply Test**: Test inventory analysis functions

## ⚙️ Configuration

### Perplexity AI Setup
Edit `src/config/perplexity.js`:

```javascript
export const PERPLEXITY_CONFIG = {
  apiKey: 'your-perplexity-api-key-here',
  baseUrl: 'https://api.perplexity.ai',
  provider: 'perplexity',
  models: {
    fast: 'sonar',
    balanced: 'sonar', 
    advanced: 'sonar'
  },
  // Agent-specific configurations
  agentSettings: {
    leadAgent: { 
      model: 'sonar', 
      temperature: 0.3, 
      max_tokens: 1000 
    },
    supportAgent: { 
      model: 'sonar', 
      temperature: 0.4, 
      max_tokens: 1500 
    },
    supplyAgent: { 
      model: 'sonar', 
      temperature: 0.2, 
      max_tokens: 1200 
    }
  }
};
```

### Environment Variables
Set up `.env` file for production:

```
REACT_APP_PERPLEXITY_API_KEY=your_api_key
REACT_APP_API_BASE_URL=your_backend_url
REACT_APP_ENVIRONMENT=production
```

### Data Customization
- **Leads**: Modify `src/data/leads.js` for custom lead data
- **Tickets**: Update `src/data/tickets.js` for support scenarios
- **Inventory**: Edit `src/data/inventory.js` for product catalog

## 🎯 Best Practices

### Lead Management
1. **Regular Scoring**: Run AI qualification weekly for new leads
2. **Follow-up Tracking**: Monitor lead progression through stages
3. **Source Analysis**: Identify highest-converting lead sources
4. **Team Alignment**: Share AI insights with sales team

### Customer Support  
1. **Response Time**: Aim for <2 hour first response on high priority
2. **AI Assistance**: Use AI-generated responses as starting templates
3. **Escalation**: Follow AI recommendations for urgent issues
4. **Quality Control**: Review AI responses before sending

### Supply Chain
1. **Daily Monitoring**: Check critical inventory levels daily
2. **Predictive Ordering**: Use AI forecasting for reorder timing  
3. **Supplier Performance**: Track delivery times and quality metrics
4. **Cost Optimization**: Follow AI recommendations for cost savings

## 🔧 Troubleshooting

### Common Issues

**AI Features Not Working:**
- Check Perplexity API key configuration
- Verify internet connectivity
- Review API quotas and limits
- Check browser console for errors

**Data Not Loading:**
- Refresh the browser page
- Check network connection
- Verify data files in `/src/data/` folder
- Look for JavaScript errors in console

**Performance Issues:**
- Clear browser cache and cookies
- Update to latest browser version
- Check system memory usage
- Optimize large datasets

### Debug Mode
Enable detailed logging by adding to browser console:
```javascript
localStorage.setItem('DEBUG', 'true');
```

## 📱 Browser Support

**Fully Supported:**
- Chrome 90+
- Firefox 88+  
- Safari 14+
- Edge 90+

**Features Requiring Modern Browser:**
- AI agent interactions
- Real-time data updates
- Advanced animations and transitions

## 🔄 Updates & Maintenance

### Regular Updates
- **Weekly**: Review AI model performance
- **Monthly**: Update lead and customer data
- **Quarterly**: Analyze conversion metrics and ROI

### Data Backup
- Export lead qualification results
- Backup customer support interactions
- Save inventory analysis reports
- Archive performance metrics

## 📞 Support & Resources

### Getting Help
1. **AI Test Panel**: Use built-in testing tools
2. **Console Logs**: Check browser developer tools
3. **Configuration**: Review `src/config/` files
4. **Documentation**: Read integration guides in `PERPLEXITY_INTEGRATION.md`

### Advanced Configuration
For enterprise deployments, custom integrations, or specific AI model requirements, refer to the technical documentation and configuration files in the `/src/config/` directory.

---

**SALESMAGISTER** - Transforming sales management through intelligent automation 🚀
