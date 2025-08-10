# Create Azure Service Connection - Step by Step

## The Problem
Your Azure DevOps pipeline is looking for a service connection named `sc-azure-sub` that doesn't exist yet.

**Error**: "service connection sc-azure-sub which could not be found"

## Solution: Create the Service Connection

### Step 1: Navigate to Service Connections
1. **Go to Azure DevOps**: https://dev.azure.com/Vibects8/2309801
2. **Click**: Project Settings (gear icon, bottom left)
3. **Under Pipelines**: Click "Service connections"

### Step 2: Create New Service Connection
1. **Click**: "New service connection" (blue button)
2. **Select**: "Azure Resource Manager"
3. **Click**: "Next"

### Step 3: Choose Authentication Method
1. **Select**: "Service principal (automatic)" ✅ (Recommended)
2. **Click**: "Next"

### Step 4: Configure Connection Details
**Scope Level**: Resource Group (recommended)

**Subscription Details:**
- **Subscription**: Select your subscription (should show as available)
- **Subscription ID**: `b2371b64-0a61-4350-9dcc-299e333eaafd` 
- **Resource group**: `cts-vibeappwe280`

**Service connection name:**
- **Service connection name**: `sc-azure-sub` ✅ (EXACT match for pipeline)
- **Description**: `Service connection for Sales-Magister deployment`

**Security:**
- ✅ **Check**: "Grant access permission to all pipelines"
- ✅ **Check**: "Allow all pipelines to use this connection" (if available)

### Step 5: Verify and Save
1. **Click**: "Verify and save"
2. **Wait** for Azure to validate the connection
3. **Should show**: ✅ "Verification succeeded"

## Alternative: Manual Service Principal Method

If automatic doesn't work, use manual method:

### Step A: Create Service Principal (Azure CLI)
```bash
# Login to Azure
az login
az account set --subscription "b2371b64-0a61-4350-9dcc-299e333eaafd"

# Create service principal
az ad sp create-for-rbac --name "sc-azure-sub-sp" \
  --role contributor \
  --scopes "/subscriptions/b2371b64-0a61-4350-9dcc-299e333eaafd/resourceGroups/cts-vibeappwe280"
```

### Step B: Use Manual Configuration
1. **Authentication method**: Service principal (manual)
2. **Enter details** from the `az ad sp create-for-rbac` output:
   - **Environment**: Azure Cloud
   - **Scope Level**: Subscription or Resource Group
   - **Subscription ID**: `b2371b64-0a61-4350-9dcc-299e333eaafd`
   - **Subscription Name**: (your subscription name)
   - **Resource Group**: `cts-vibeappwe280`
   - **Service Principal Id**: (appId from CLI output)
   - **Service Principal Key**: (password from CLI output)
   - **Tenant ID**: (tenant from CLI output)

## After Creating Service Connection

### Verify It Works
1. **Go back to**: Pipelines → Your pipeline
2. **Click**: "Run pipeline"
3. **Should now**: Proceed past the authorization error

### Troubleshooting

**If connection creation fails:**
1. **Check permissions**: You need Owner/Contributor on the subscription/resource group
2. **Try Resource Group scope** instead of Subscription scope
3. **Contact admin** if you don't have sufficient permissions

**If pipeline still fails:**
1. **Verify name**: Connection name must be exactly `sc-azure-sub`
2. **Check authorization**: Go to Service connections → sc-azure-sub → Security → Grant access to all pipelines

## Expected Success
After creating the service connection:
✅ Pipeline will authenticate to Azure
✅ Can deploy to your App Service `CTS-VibeAppwe2801-2`
✅ Will use resource group `cts-vibeappwe280`

## Quick Verification
After creating the service connection, run this test in Azure DevOps:
1. Go to Service connections
2. Find `sc-azure-sub`
3. Click "Verify" 
4. Should show ✅ "Verification succeeded"
