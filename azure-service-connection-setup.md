# Complete Azure Service Connection Setup

## Current Status
Your pipeline YML is ready, but it needs an Azure service connection named `sc-azure-sub` to connect to your Azure resources.

## Updated Pipeline Features
✅ Added variables for easy configuration
✅ Uses your exact Azure resource names
✅ Ready for deployment to `CTS-VibeAppwe2801-2`

## Required: Create Azure Service Connection

### Step 1: Access Azure DevOps Settings
1. **Go to**: https://dev.azure.com/Vibects8/2309801
2. **Click**: Project Settings (⚙️ gear icon, bottom left)
3. **Under Pipelines**: Click "Service connections"

### Step 2: Create New Service Connection
1. **Click**: "New service connection" (blue button)
2. **Select**: "Azure Resource Manager"
3. **Click**: "Next"

### Step 3: Choose Authentication Method
1. **Select**: "Service principal (automatic)" ✅ **Recommended**
2. **Click**: "Next"

### Step 4: Configure Connection Details
**Scope Level**: Resource Group ✅ **Recommended for security**

**Your Specific Details:**
- **Subscription**: Select from dropdown (should auto-populate)
- **Subscription ID**: `b2371b64-0a61-4350-9dcc-299e333eaafd`
- **Resource group**: `cts-vibeappwe280` ⚠️ **Must match exactly**
- **Service connection name**: `sc-azure-sub` ⚠️ **Must match pipeline exactly**
- **Description**: `Sales-Magister Azure deployment connection`

**Security Settings:**
- ✅ **Grant access permission to all pipelines**
- ✅ **Allow all pipelines to use this connection** (if available)

### Step 5: Verify and Save
1. **Click**: "Verify and save"
2. **Wait** for Azure validation (30-60 seconds)
3. **Success message**: "Verification succeeded" ✅

## Pipeline Variables Configured
Your updated pipeline now uses these variables:
```yaml
variables:
  azureSubscription: 'sc-azure-sub'      # Service connection name
  appServiceName: 'CTS-VibeAppwe2801-2'  # Your App Service
  resourceGroupName: 'cts-vibeappwe280'  # Your Resource Group
```

## Expected Pipeline Flow After Service Connection

### Build Stage (3-5 minutes)
1. ✅ Install Node.js 18.x
2. ✅ Run `npm ci` (clean install)
3. ✅ Run `npm run build` (React production build)
4. ✅ Create ZIP package of build folder
5. ✅ Publish as pipeline artifact

### Deploy Stage (2-4 minutes)
1. ✅ Download build artifact
2. ✅ Connect to Azure using `sc-azure-sub`
3. ✅ Deploy ZIP to `CTS-VibeAppwe2801-2`
4. ✅ Configure Node.js 18 LTS runtime
5. ✅ Set PM2 startup command for SPA routing
6. ✅ Configure app settings

### Final Result
🎉 **Your Sales-Magister app will be live at**: 
`https://cts-vibeappwe2801-2.azurewebsites.net`

## Troubleshooting Service Connection Creation

### If "Verify and save" fails:
1. **Check permissions**: You need Owner/Contributor on Azure subscription
2. **Try different scope**: Use "Subscription" instead of "Resource Group"
3. **Check resource group name**: Must be exactly `cts-vibeappwe280`
4. **Contact admin**: May need elevated permissions

### If you don't have Azure permissions:
**Ask your Azure admin to create the service connection with these exact details:**
- **Name**: `sc-azure-sub`
- **Type**: Azure Resource Manager (Service Principal)
- **Subscription ID**: `b2371b64-0a61-4350-9dcc-299e333eaafd`
- **Resource Group**: `cts-vibeappwe280`
- **Grant pipeline access**: Yes

## After Creating Service Connection

### Test the Pipeline
1. **Go to**: Pipelines → Select your pipeline
2. **Click**: "Run pipeline"
3. **Select**: main branch
4. **Click**: "Run"

### Monitor Progress
- **Build logs**: Watch npm install and build process
- **Deploy logs**: Monitor Azure deployment
- **Duration**: Total ~5-10 minutes for complete deployment

## Verification Commands
After successful deployment:
```bash
# Test your deployed app
curl -I https://cts-vibeappwe2801-2.azurewebsites.net

# Should return HTTP 200 with React app
```

Your pipeline is now properly configured to connect to Azure and deploy your Sales-Magister React application! 🚀
