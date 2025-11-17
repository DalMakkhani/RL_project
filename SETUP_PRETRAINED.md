# Quick Setup Script for Pre-trained Models

## You Have Pre-trained Models - No Training Needed! 🎉

Since you already have the trained `cql_model.pt` file, you can skip the 10-30 minute training process.

### Setup Steps:

#### 1. Create the saved_models Directory
```bash
mkdir backend\saved_models
```

#### 2. Place Your Model Files

Copy your pre-trained files to `backend\saved_models\`:

**Required Files:**
- ✅ `cql_model.pt` - Your trained CQL model (you have this!)
- ✅ `actions.npy` - List of all actions (questions + categories)
- ✅ `action2id.npy` - Action to ID mapping
- ✅ `clarifying_questions.npy` - List of clarifying questions
- ✅ `final_categories.npy` - List of final categories

**Optional Files:**
- `bc_model.pt` - Behavioral cloning model (backup)
- `metadata.npy` - Model metadata

#### 3. Generate Missing Files (If Needed)

If you only have `cql_model.pt`, you can generate the other required files by running just **Step 1-3** of the notebook:

**Quick Method:**
1. Open `optimzed.ipynb` in VS Code
2. Run **only these cells**:
   - Cell 1: Load data
   - Cell 2: Load embedder
   - Cell 3: Enumerate actions
3. Then run this in a new cell:

```python
import numpy as np
import os

# Create directory
os.makedirs('backend/saved_models', exist_ok=True)

# Save the action files (from Step 3 variables)
np.save('backend/saved_models/actions.npy', np.array(action_list, dtype=object))
np.save('backend/saved_models/action2id.npy', action2id)
np.save('backend/saved_models/clarifying_questions.npy', np.array(clarifying_questions, dtype=object))
np.save('backend/saved_models/final_categories.npy', np.array(final_categories, dtype=object))

# Copy your cql_model.pt to backend/saved_models/
print("✓ Action files saved!")
print("Now copy your cql_model.pt to backend/saved_models/")
```

This takes **2-3 minutes** instead of 30 minutes!

#### 4. Verify Files Exist

Check that you have these files:
```bash
dir backend\saved_models
```

You should see:
```
cql_model.pt
actions.npy
action2id.npy
clarifying_questions.npy
final_categories.npy
```

#### 5. Start the Application

```bash
start.bat
```

The startup script will:
- ✅ Skip training (models already exist)
- ✅ Set up Python environment
- ✅ Install dependencies
- ✅ Start backend server
- ✅ Start frontend server

---

## Alternative: Use Pre-configured Setup Script

I've created a PowerShell script to automate this:

```powershell
# Run this if you have cql_model.pt in your current directory
.\setup_pretrained_models.ps1
```

---

## File Structure

```
backend/
├── saved_models/           ← Place your models here
│   ├── cql_model.pt       ← Your pre-trained model
│   ├── actions.npy        ← Generated from dataset
│   ├── action2id.npy      ← Generated from dataset
│   ├── clarifying_questions.npy
│   ├── final_categories.npy
│   └── metadata.npy (optional)
├── main.py
├── models.py
└── requirements.txt
```

---

## Troubleshooting

### "Model not loaded" Error
- Ensure `cql_model.pt` is in `backend/saved_models/`
- Ensure all `.npy` files are present
- Check file permissions

### "Action files not found" Warning
- Run Steps 1-3 of notebook to generate action files
- Or extract them from your training dataset

### Backend Won't Start
- Check Python environment is activated
- Verify all dependencies installed: `pip install -r backend/requirements.txt`

---

## Time Savings

| Method | Time | What You Do |
|--------|------|-------------|
| **Full Training** | 30 min | Run entire notebook |
| **Pre-trained Setup** | 3 min | Run Steps 1-3, copy model |
| **With Action Files** | 30 sec | Just copy files and start |

---

## Ready to Go!

Once your files are in place:
```bash
start.bat
```

Your application will start in **seconds** instead of **minutes**! 🚀
