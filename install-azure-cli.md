# Install Azure CLI on Windows

## Method 1: Using PowerShell (Recommended)

### Install using PowerShell
```powershell
# Run PowerShell as Administrator
# Install Azure CLI using PowerShell
Invoke-WebRequest -Uri https://aka.ms/installazurecliwindows -OutFile .\AzureCLI.msi
Start-Process msiexec.exe -Wait -ArgumentList '/I AzureCLI.msi /quiet'
Remove-Item .\AzureCLI.msi
```

### After Installation
```powershell
# Close and reopen PowerShell/Terminal
# Verify installation
az --version

# Login to Azure
az login
```

## Method 2: Manual Download (Alternative)

### Download and Install
1. **Download**: Go to https://docs.microsoft.com/en-us/cli/azure/install-azure-cli-windows
2. **Download MSI**: Click "Download the MSI installer"
3. **Install**: Run the downloaded `.msi` file
4. **Restart Terminal**: Close and reopen PowerShell/Command Prompt

### Verify Installation
```bash
az --version
```

## Method 3: Using Winget (Windows Package Manager)

### If you have Winget installed
```powershell
# Install Azure CLI using Winget
winget install Microsoft.AzureCLI
```

## Method 4: Using Chocolatey (If you have Chocolatey)

### Install with Chocolatey
```powershell
# Install Azure CLI using Chocolatey
choco install azure-cli
```

## Troubleshooting

### If 'az' is still not recognized after installation:

1. **Restart Terminal**: Close and reopen PowerShell
2. **Check PATH**: Azure CLI should be added to your PATH automatically
3. **Manual PATH**: If still not working, add to PATH manually:
   - Default installation path: `C:\Program Files (x86)\Microsoft SDKs\Azure\CLI2\wbin`

### Check Installation Location
```powershell
# Check if Azure CLI is installed but not in PATH
Get-ChildItem -Path "C:\Program Files*" -Recurse -Name "az.exe" -ErrorAction SilentlyContinue
```

## After Successful Installation

### Login to Azure
```bash
# Login to your Azure account
az login

# Set your subscription (if you have multiple)
az account list --output table
az account set --subscription "your-subscription-id"

# Verify you can access resources
az account show
```

## Next Steps After Installation

Once Azure CLI is installed and you're logged in, you can run the Sales-Magister deployment commands:

```bash
# Configure your existing App Service
az webapp config set --name cts-vibeappwe2801-2 --resource-group rg-cts-vibeappwe2801 --linux-fx-version "NODE|18-lts"
az webapp config appsettings set --name cts-vibeappwe2801-2 --resource-group rg-cts-vibeappwe2801 --settings WEBSITE_NODE_DEFAULT_VERSION="18-lts"
az webapp config set --name cts-vibeappwe2801-2 --resource-group rg-cts-vibeappwe2801 --startup-file "pm2 serve /home/site/wwwroot --no-daemon --spa"
```

## Quick Installation Check
After installation, this should work:
```bash
az --version
az login
az account show
```
