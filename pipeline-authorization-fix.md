# Fix Azure DevOps Pipeline Authorization

## Current Issue
Your pipeline failed with: **"service connection sc-azure-sub which could not be found"**

## Root Cause
The Azure Resource Manager service connection doesn't exist in your Azure DevOps project.

## Required Actions (Choose One)

### Option 1: Create Missing Service Connection (Recommended)

#### Quick Steps:
1. **Azure DevOps** → **Project Settings** → **Service connections**
2. **New service connection** → **Azure Resource Manager** → **Service principal (automatic)**
3. **Details**:
   - **Subscription ID**: `b2371b64-0a61-4350-9dcc-299e333eaafd`
   - **Resource Group**: `cts-vibeappwe280` 
   - **Service connection name**: `sc-azure-sub` (exact match)
   - **☑️ Grant access permission to all pipelines**
4. **Verify and save**

### Option 2: Update Pipeline to Use Existing Connection

If you already have a service connection with a different name:

1. **Find existing connection**:
   - Go to Project Settings → Service connections
   - Note the actual name (e.g., `Azure-subscription-1`, `DefaultConnection`, etc.)

2. **Update pipeline YML**:
```yaml
# In azure-pipelines.yml, change:
azureSubscription: 'sc-azure-sub'
# To your actual connection name:
azureSubscription: 'YourActualConnectionName'
```

### Option 3: Use Different Connection Name

Update the pipeline to use a new connection name:

```yaml
# Change in azure-pipelines.yml:
azureSubscription: 'cts-azure-connection'
```

Then create service connection with name `cts-azure-connection`.

## Recommended Solution: Create the Service Connection

**Why this is best:**
- ✅ No code changes needed
- ✅ Matches existing pipeline configuration
- ✅ Clear naming convention
- ✅ Future-proof

## After Creating Service Connection

### Test the Fix
1. **Go to** Pipelines → Select your pipeline
2. **Click** "Run pipeline"
3. **Should proceed** past authorization and start building

### Expected Pipeline Flow
1. ✅ **Build Stage**: Install dependencies, build React app
2. ✅ **Deploy Stage**: Deploy to `CTS-VibeAppwe2801-2` 
3. ✅ **Result**: App live at `https://cts-vibeappwe2801-2.azurewebsites.net`

## Verification Commands

After successful deployment, verify:
```bash
# Test the deployed app
curl -I https://cts-vibeappwe2801-2.azurewebsites.net

# Should return HTTP 200 and React app
```

## Need Help?

**If service connection creation fails:**
- You may need **Owner** or **Contributor** permissions on the Azure subscription
- Try **Resource Group** scope instead of **Subscription** scope
- Contact your Azure admin for permission elevation

**If pipeline still fails after creating connection:**
- Check that connection name is exactly `sc-azure-sub`
- Verify the connection has access to resource group `cts-vibeappwe280`
- Ensure pipeline is authorized to use the connection
