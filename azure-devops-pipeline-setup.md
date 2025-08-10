# Azure DevOps Pipeline Setup and Deployment Guide

## Prerequisites Checklist
Before starting, ensure you have completed:
- ✅ Code pushed to Azure Repos
- ✅ Azure App Service created and configured
- ✅ `azure-pipelines.yml` file in your repository root
- ✅ Service connection `sc-azure-sub` configured in Azure DevOps

## Step 1: Create Service Connection (If Not Already Done)

### Navigate to Project Settings
1. Go to Azure DevOps: https://dev.azure.com/Vibects8/2309801
2. Click on **Project Settings** (gear icon, bottom left)
3. Under **Pipelines**, click **Service connections**

### Create Azure Resource Manager Connection
1. Click **New service connection**
2. Select **Azure Resource Manager**
3. Choose **Service principal (automatic)**
4. Select your **Subscription**
5. Select **Resource group**: `rg-cts-vibeappwe2801`
6. **Service connection name**: `sc-azure-sub`
7. **Description**: `Service connection for Sales-Magister deployment`
8. Check **Grant access permission to all pipelines**
9. Click **Save**

## Step 2: Create the Pipeline

### Navigate to Pipelines
1. In Azure DevOps, go to **Pipelines** → **Pipelines**
2. Click **New pipeline** (or **Create Pipeline**)

### Configure Pipeline Source
1. Select **Azure Repos Git**
2. Choose your repository: `2309801`
3. Select **Existing Azure Pipelines YAML file**
4. **Branch**: `main`
5. **Path**: `/azure-pipelines.yml`
6. Click **Continue**

### Review and Customize Pipeline
1. Review the YAML configuration
2. **Important**: Update these variables if different from defaults:
   ```yaml
   variables:
     nodeVersion: '18.x'
     buildConfiguration: 'production'
   ```
3. In the Deploy stage, verify:
   - `azureSubscription: 'sc-azure-sub'` matches your service connection
   - `appName: 'cts-vibeappwe2801-2'` matches your App Service name
   - `resourceGroupName: 'rg-cts-vibeappwe2801'` matches your resource group

### Save and Run Pipeline
1. Click **Save and run**
2. Add commit message: `Add Azure DevOps CI/CD pipeline`
3. Click **Save and run** again

## Step 3: Monitor Pipeline Execution

### Build Stage
Monitor the build process:
1. **Install Node.js**: Should complete in ~30 seconds
2. **Install dependencies**: May take 1-3 minutes
3. **Build React app**: Should take 1-2 minutes
4. **Archive build files**: Should complete quickly
5. **Publish artifacts**: Should complete in seconds

### Deploy Stage
Monitor the deployment:
1. **Download build artifacts**: Quick step
2. **Deploy to Azure App Service**: May take 2-5 minutes
3. **Configure App Service Settings**: Should complete quickly

## Step 4: Verify Deployment

### Check Pipeline Status
1. Ensure both **Build** and **Deploy** stages show green checkmarks
2. Click on each stage to see detailed logs if needed

### Test the Application
1. Navigate to your App Service URL: `https://cts-vibeappwe2801-2.azurewebsites.net`
2. Verify the React application loads correctly
3. Test navigation between different routes to ensure SPA routing works
4. Check browser console for any errors

## Step 5: Set Up Environments (Optional but Recommended)

### Create Environments
1. Go to **Pipelines** → **Environments**
2. Click **New environment**
3. **Name**: `production`
4. **Description**: `Production environment for Sales-Magister`
5. **Resource**: Leave empty for now
6. Click **Create**

### Add Approval Gates (Optional)
1. In the `production` environment, click the three dots → **Approvals and checks**
2. Click **+** → **Approvals**
3. Add approvers (your email or team members)
4. Set **Number of approvers required**: `1`
5. **Allow approvers to approve their own runs**: Check if you're the only one
6. Click **Create**

## Step 6: Configure Branch Policies (Recommended)

### Protect Main Branch
1. Go to **Repos** → **Branches**
2. Find `main` branch, click the three dots → **Branch policies**
3. Enable **Require a minimum number of reviewers**: `1`
4. Enable **Check for linked work items**
5. Enable **Check for comment resolution**
6. Under **Build validation**, click **+**
7. Select your pipeline: `Sales-Magister CI/CD`
8. **Path filter**: Leave empty (applies to all changes)
9. **Policy requirement**: Required
10. Click **Save**

## Step 7: Automate Future Deployments

### Trigger Automatic Builds
The pipeline will now automatically trigger when:
- Code is pushed to the `main` branch
- Pull requests are merged to `main`

### Manual Pipeline Runs
To manually run the pipeline:
1. Go to **Pipelines** → **Pipelines**
2. Select your pipeline
3. Click **Run pipeline**
4. Select **Branch/tag**: `main`
5. Click **Run**

## Step 8: Pipeline Variables and Secrets (If Needed)

### Add Pipeline Variables
If you need environment-specific variables:
1. Go to your pipeline → **Edit**
2. Click **Variables** (top right)
3. Add variables like:
   - `REACT_APP_API_URL`: Your API endpoint
   - `REACT_APP_ENVIRONMENT`: `production`
4. Mark sensitive variables as **Secret**

### Update azure-pipelines.yml for Variables
```yaml
- script: |
    npm run build
  displayName: 'Build React app'
  env:
    CI: true
    REACT_APP_API_URL: $(REACT_APP_API_URL)
    REACT_APP_ENVIRONMENT: $(REACT_APP_ENVIRONMENT)
```

## Troubleshooting Common Issues

### Build Failures
```bash
# If npm ci fails, check Node version
- task: NodeTool@0
  inputs:
    versionSpec: '18.x'  # Ensure this matches your local version

# If build fails due to warnings treated as errors
- script: |
    CI=false npm run build  # Ignore warnings in CI
```

### Deployment Failures
- **Service Connection Issues**: Verify `sc-azure-sub` has proper permissions
- **App Service Not Found**: Double-check app name and resource group
- **Deployment Timeout**: Increase timeout in AzureWebApp@1 task

### SPA Routing Issues
If routes don't work after deployment:
```bash
# Check startup command in App Service
az webapp config show --name cts-vibeappwe2801-2 --resource-group rg-cts-vibeappwe2801 --query linuxFxVersion

# Verify PM2 is serving with SPA flag
# Should see: pm2 serve /home/site/wwwroot --no-daemon --spa
```

## Monitoring and Maintenance

### Pipeline Analytics
- Go to **Pipelines** → **Analytics** to view success rates and duration trends
- Set up email notifications for failed builds

### App Service Monitoring
```bash
# View deployment history
az webapp deployment list --name cts-vibeappwe2801-2 --resource-group rg-cts-vibeappwe2801

# Check app logs
az webapp log tail --name cts-vibeappwe2801-2 --resource-group rg-cts-vibeappwe2801
```

## Expected Final Result
After completing all steps, you should have:
- ✅ Fully automated CI/CD pipeline
- ✅ Code builds and deploys automatically on main branch changes
- ✅ React app running on Azure App Service with proper SPA routing
- ✅ Environment protection with approval gates (if configured)
- ✅ Branch protection requiring reviews and successful builds
- ✅ Monitoring and logging in place

## Quick Command Summary

### Essential Commands to Run
```bash
# 1. Commit and push code
git add .
git commit -m "Initial commit with CI/CD pipeline"
git push -u origin main

# 2. Create Azure resources
az group create --name rg-cts-vibeappwe2801 --location "East US"
az appservice plan create --name plan-cts-vibeappwe2801 --resource-group rg-cts-vibeappwe2801 --is-linux --sku B1
az webapp config set --name cts-vibeappwe2801-2 --resource-group rg-cts-vibeappwe2801 --linux-fx-version "NODE|18-lts"

# 3. Configure App Service
az webapp config set --name cts-vibeappwe2801-2 --resource-group rg-cts-vibeappwe2801 --startup-file "pm2 serve /home/site/wwwroot --no-daemon --spa"
az webapp config appsettings set --name cts-vibeappwe2801-2 --resource-group rg-cts-vibeappwe2801 --settings WEBSITE_NODE_DEFAULT_VERSION="18-lts"

# 4. Verify deployment
curl -I https://cts-vibeappwe2801-2.azurewebsites.net
```

Your Sales-Magister application is now fully deployed with enterprise-grade CI/CD!
