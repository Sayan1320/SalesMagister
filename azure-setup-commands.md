# Azure CLI Commands for Sales-Magister App Service Setup

## Prerequisites
```bash
# Login to Azure
az login

# Set your subscription (replace with your subscription ID)
az account set --subscription "your-subscription-id"
```

## 1. Create Resource Group (if not exists)
```bash
# Create resource group (replace location as needed)
az group create \
  --name rg-cts-vibeappwe2801 \
  --location "East US"
```

## 2. Create App Service Plan (Linux) - if needed
```bash
# Create Linux App Service Plan with Node.js support (only if needed)
az appservice plan create \
  --name plan-cts-vibeappwe2801 \
  --resource-group rg-cts-vibeappwe2801 \
  --is-linux \
  --sku B1 \
  --location "East US"
```

## 3. Configure Existing App Service
```bash
# Update existing app service runtime (cts-vibeappwe2801-2 already exists)
az webapp config set \
  --name cts-vibeappwe2801-2 \
  --resource-group rg-cts-vibeappwe2801 \
  --linux-fx-version "NODE|18-lts"
```

## 4. Configure App Service Settings
```bash
# Set Node.js version
az webapp config appsettings set \
  --name cts-vibeappwe2801-2 \
  --resource-group rg-cts-vibeappwe2801 \
  --settings WEBSITE_NODE_DEFAULT_VERSION="18-lts"

# Set startup command for SPA with PM2
az webapp config set \
  --name cts-vibeappwe2801-2 \
  --resource-group rg-cts-vibeappwe2801 \
  --startup-file "pm2 serve /home/site/wwwroot --no-daemon --spa"

# Disable build during deployment (we're deploying pre-built files)
az webapp config appsettings set \
  --name cts-vibeappwe2801-2 \
  --resource-group rg-cts-vibeappwe2801 \
  --settings SCM_DO_BUILD_DURING_DEPLOYMENT="false"

# Enable HTTPS only
az webapp update \
  --name cts-vibeappwe2801-2 \
  --resource-group rg-cts-vibeappwe2801 \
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
  --name cts-vibeappwe2801-2 \
  --resource-group rg-cts-vibeappwe2801 \
  --query defaultHostName \
  --output tsv

# Get all app settings
az webapp config appsettings list \
  --name cts-vibeappwe2801-2 \
  --resource-group rg-cts-vibeappwe2801 \
  --output table
```

## 7. Optional: Custom Domain Setup
```bash
# If you have a custom domain, add it
az webapp config hostname add \
  --webapp-name cts-vibeappwe2801-2 \
  --resource-group rg-cts-vibeappwe2801 \
  --hostname yourdomain.com

# Enable SSL for custom domain
az webapp config ssl bind \
  --certificate-thumbprint your-cert-thumbprint \
  --ssl-type SNI \
  --name cts-vibeappwe2801-2 \
  --resource-group rg-cts-vibeappwe2801
```

## Expected Results
After running these commands, you should have:
- ✅ Resource Group: `rg-cts-vibeappwe2801`
- ✅ App Service Plan: `plan-cts-vibeappwe2801` (Linux B1)
- ✅ Web App: `cts-vibeappwe2801-2`
- ✅ Runtime: Node.js 18 LTS
- ✅ SPA routing enabled with PM2
- ✅ HTTPS enforced
- ✅ Ready for deployment via Azure DevOps

## Verification
Visit: `https://cts-vibeappwe2801-2.azurewebsites.net` (will show default page until first deployment)

## Cleanup (if needed)
```bash
# Delete the entire resource group and all resources (CAUTION!)
az group delete --name rg-cts-vibeappwe2801 --yes --no-wait
```
