# Git Setup and Azure Repos Integration Guide

## Step 1: Initialize Git Repository
```bash
# Initialize Git repository (if not already done)
git init

# Check current status
git status
```

## Step 2: Add and Commit All Files
```bash
# Add all files to staging
git add .

# Commit the initial version
git commit -m "Initial commit: Sales-Magister React app with Azure DevOps CI/CD pipeline"
```

## Step 3: Add Azure Repos Remote
Using the provided Azure Repos URL:
```bash
# Add Azure Repos as remote origin
git remote add origin https://Vibects8@dev.azure.com/Vibects8/2309801/_git/2309801

# Verify remote was added correctly
git remote -v
```

## Step 4: Set Up Main Branch and Push
```bash
# Ensure you're on the main branch
git branch -M main

# Push to Azure Repos (you'll be prompted for credentials)
git push -u origin main
```

## Step 5: Configure Git Credentials (Optional)
If you want to avoid entering credentials repeatedly:

### Option A: Using Git Credential Manager
```bash
# Install Git Credential Manager (if not already installed)
# On Windows: Already included with Git for Windows
# On macOS: brew install --cask git-credential-manager
# On Linux: Follow official installation guide

# Configure credential helper
git config --global credential.helper manager-core
```

### Option B: Using Personal Access Token
```bash
# Generate a PAT in Azure DevOps:
# 1. Go to Azure DevOps → User Settings → Personal Access Tokens
# 2. Create new token with "Code (read & write)" permissions
# 3. Copy the token

# Use the token as password when prompted, or store it:
git config --global credential.helper store
# Then do a git operation and enter:
# Username: Vibects8
# Password: [your-personal-access-token]
```

## Step 6: Verify Repository Setup
```bash
# Check remote tracking
git branch -vv

# View commit history
git log --oneline

# Verify files are tracked correctly
git ls-files
```

## Alternative: SSH Setup (More Secure)
If you prefer SSH authentication:

### Configure SSH Key
```bash
# Generate SSH key (if you don't have one)
ssh-keygen -t rsa -b 4096 -C "your.email@example.com"

# Add key to SSH agent
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_rsa

# Copy public key to clipboard
cat ~/.ssh/id_rsa.pub
```

### Add SSH Key to Azure DevOps
1. Go to Azure DevOps → User Settings → SSH Public Keys
2. Click "New Key"
3. Paste your public key
4. Give it a name and save

### Use SSH Remote URL
```bash
# Remove HTTPS remote and add SSH remote
git remote remove origin
git remote add origin git@ssh.dev.azure.com:v3/Vibects8/2309801/2309801

# Push using SSH
git push -u origin main
```

## Common Git Operations for Development
```bash
# Create and switch to feature branch
git checkout -b feature/new-feature

# Add changes
git add .
git commit -m "Add new feature"

# Push feature branch
git push -u origin feature/new-feature

# Switch back to main
git checkout main

# Pull latest changes
git pull origin main

# Merge feature branch (after PR approval)
git merge feature/new-feature

# Push updated main branch
git push origin main

# Delete feature branch locally
git branch -d feature/new-feature

# Delete feature branch on remote
git push origin --delete feature/new-feature
```

## Troubleshooting

### Authentication Issues
```bash
# Clear stored credentials
git config --global --unset credential.helper
git config --system --unset credential.helper

# Or reset credential manager
git credential-manager-core erase <<< "url=https://dev.azure.com"
```

### Push Rejected
```bash
# If push is rejected due to non-fast-forward
git pull --rebase origin main
git push origin main
```

### Large Files
```bash
# If you have large files, consider Git LFS
git lfs track "*.zip"
git lfs track "*.tar.gz"
git add .gitattributes
git commit -m "Add LFS tracking"
```

## Expected Results
After completing these steps, you should have:
- ✅ Local Git repository initialized
- ✅ All files committed to main branch
- ✅ Remote connection to Azure Repos established
- ✅ Code pushed to Azure Repos
- ✅ Ready for Azure DevOps pipeline setup

## Next Steps
1. Navigate to Azure DevOps project: https://dev.azure.com/Vibects8/2309801
2. Go to Repos → Files to verify your code is there
3. Follow the pipeline setup guide to create the CI/CD pipeline
