# Fix Azure App Service Runtime Configuration

## Current Issue
Your Azure App Service `CTS-VibeAppwe2801-2` is currently configured with:
- **Runtime Stack**: Python 3.9 ❌
- **Needs**: Node.js 18 LTS ✅

## Required Azure CLI Commands

### 1. Login to Azure
```bash
az login
az account set --subscription "b2371b64-0a61-4350-9dcc-299e333eaafd"
```

### 2. Fix Runtime Stack (Critical)
```bash
# Change from Python to Node.js 18 LTS
az webapp config set \
  --name CTS-VibeAppwe2801-2 \
  --resource-group cts-vibeappwe280 \
  --linux-fx-version "NODE|18-lts"
```

### 3. Configure for React SPA
```bash
# Set Node.js version
az webapp config appsettings set \
  --name CTS-VibeAppwe2801-2 \
  --resource-group cts-vibeappwe280 \
  --settings WEBSITE_NODE_DEFAULT_VERSION="18-lts"

# Set startup command for SPA routing
az webapp config set \
  --name CTS-VibeAppwe2801-2 \
  --resource-group cts-vibeappwe280 \
  --startup-file "pm2 serve /home/site/wwwroot --no-daemon --spa"

# Disable build during deployment (using pre-built files)
az webapp config appsettings set \
  --name CTS-VibeAppwe2801-2 \
  --resource-group cts-vibeappwe280 \
  --settings SCM_DO_BUILD_DURING_DEPLOYMENT="false"
```

### 4. Verify Configuration
```bash
# Check runtime stack
az webapp config show \
  --name CTS-VibeAppwe2801-2 \
  --resource-group cts-vibeappwe280 \
  --query linuxFxVersion

# Check app settings
az webapp config appsettings list \
  --name CTS-VibeAppwe2801-2 \
  --resource-group cts-vibeappwe280 \
  --output table
```

## Expected Results After Running Commands
- ✅ Runtime Stack: Node|18-lts
- ✅ Startup Command: pm2 serve /home/site/wwwroot --no-daemon --spa
- ✅ App Setting: WEBSITE_NODE_DEFAULT_VERSION = 18-lts
- ✅ Ready for React deployment

## Alternative: Azure Portal Method
If you prefer using the portal:

1. **Go to**: Configuration → General Settings
2. **Stack**: Node.js
3. **Major version**: 18 LTS
4. **Startup Command**: `pm2 serve /home/site/wwwroot --no-daemon --spa`
5. **Save** changes

## After Configuration
Your app will be ready to receive the React build from the Azure DevOps pipeline!
