# Azure CLI Commands for Sales-Magister App Service Setup

## Prerequisites
```bash
# Login to Azure
az login

# Set your subscription (replace with your subscription ID)
az account set --subscription "your-subscription-id"
```

## 1. Create Resource Group
```bash
# Create resource group (replace location as needed)
az group create \
  --name rg-sales-magister \
  --location "East US"
```

## 2. Create App Service Plan (Linux)
```bash
# Create Linux App Service Plan with Node.js support
az appservice plan create \
  --name plan-sales-magister \
  --resource-group rg-sales-magister \
  --is-linux \
  --sku B1 \
  --location "East US"
```

## 3. Create App Service (Web App)
```bash
# Create the web app with Node 18 runtime
az webapp create \
  --name sales-magister-web \
  --resource-group rg-sales-magister \
  --plan plan-sales-magister \
  --runtime "NODE:18-lts"
```

## 4. Configure App Service Settings
```bash
# Set Node.js version
az webapp config appsettings set \
  --name sales-magister-web \
  --resource-group rg-sales-magister \
  --settings WEBSITE_NODE_DEFAULT_VERSION="18-lts"

# Set startup command for SPA with PM2
az webapp config set \
  --name sales-magister-web \
  --resource-group rg-sales-magister \
  --startup-file "pm2 serve /home/site/wwwroot --no-daemon --spa"

# Disable build during deployment (we're deploying pre-built files)
az webapp config appsettings set \
  --name sales-magister-web \
  --resource-group rg-sales-magister \
  --settings SCM_DO_BUILD_DURING_DEPLOYMENT="false"

# Enable HTTPS only
az webapp update \
  --name sales-magister-web \
  --resource-group rg-sales-magister \
  --https-only true
```

## 5. Configure SPA Routing (Alternative Method)
```bash
# Create web.config for SPA routing fallback (if needed)
az webapp config set \
  --name sales-magister-web \
  --resource-group rg-sales-magister \
  --generic-configurations '{"virtualApplications": [{"virtualPath": "/", "physicalPath": "site\\wwwroot", "preloadEnabled": true}]}'
```

## 6. Get App Service Information
```bash
# Get the default hostname
az webapp show \
  --name sales-magister-web \
  --resource-group rg-sales-magister \
  --query defaultHostName \
  --output tsv

# Get all app settings
az webapp config appsettings list \
  --name sales-magister-web \
  --resource-group rg-sales-magister \
  --output table
```

## 7. Optional: Custom Domain Setup
```bash
# If you have a custom domain, add it
az webapp config hostname add \
  --webapp-name sales-magister-web \
  --resource-group rg-sales-magister \
  --hostname yourdomain.com

# Enable SSL for custom domain
az webapp config ssl bind \
  --certificate-thumbprint your-cert-thumbprint \
  --ssl-type SNI \
  --name sales-magister-web \
  --resource-group rg-sales-magister
```

## Expected Results
After running these commands, you should have:
- ✅ Resource Group: `rg-sales-magister`
- ✅ App Service Plan: `plan-sales-magister` (Linux B1)
- ✅ Web App: `sales-magister-web`
- ✅ Runtime: Node.js 18 LTS
- ✅ SPA routing enabled with PM2
- ✅ HTTPS enforced
- ✅ Ready for deployment via Azure DevOps

## Verification
Visit: `https://sales-magister-web.azurewebsites.net` (will show default page until first deployment)

## Cleanup (if needed)
```bash
# Delete the entire resource group and all resources
az group delete --name rg-sales-magister --yes --no-wait
```
