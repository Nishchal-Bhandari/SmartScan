# SmartScan Quick Start Guide

## 🚀 Running the Application

### Step 1: Start the Backend

Open a terminal/PowerShell window:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

You should see:
```
🚀 SmartScan Backend Starting...
📊 API available at: http://localhost:5000
🔒 Default users: doctor1/pass123, nurse2/medcare, admin/admin123
```

### Step 2: Start the Frontend

Open a NEW terminal/PowerShell window:

```powershell
cd frontend
npm install
npm run dev
```

You should see:
```
  VITE ready in XXX ms
  ➜  Local:   http://localhost:3000/
```

### Step 3: Access the Application

Open your browser and go to: **http://localhost:3000**

Login with:
- Username: `doctor1`
- Password: `pass123`

## 🎯 Demo Workflow

1. **Login** → Use demo credentials
2. **Dashboard** → View empty dashboard (no scans yet)
3. **Upload Scan** → Click "Upload Scan" button
4. **Select Image** → Choose any medical image (or sample X-ray)
5. **Enter Details** → Patient name and ID
6. **Analyze** → Wait 5-10 seconds for AI analysis
7. **View Results** → See Grad-CAM heatmap, diagnosis, urgency
8. **Submit Feedback** → Rate the AI's accuracy

## 📸 Test Images

You can use any medical images (X-rays, CT scans, MRIs) or download sample images from:
- [Kaggle Chest X-Ray Dataset](https://www.kaggle.com/datasets/paultimothymooney/chest-xray-pneumonia)
- [NIH Chest X-rays](https://nihcc.app.box.com/v/ChestXray-NIHCC)

Or use any JPG/PNG image for testing purposes.

## ❓ Troubleshooting

### Backend won't start
- Check Python version: `python --version` (should be 3.8+)
- Ensure port 5000 is available
- Try: `python -m pip install --upgrade pip`

### Frontend won't start
- Check Node version: `node --version` (should be 16+)
- Delete `node_modules` and run `npm install` again
- Ensure port 3000 is available

### Can't login
- Check backend console for errors
- Verify `backend/data/users.json` exists
- Use exact credentials: `doctor1` / `pass123`

### Upload fails
- Check file size (max 16MB)
- Use supported formats: JPG, PNG, DICOM
- Check backend console for detailed error

## 🎬 Hackathon Demo Script

**[2 minutes setup]**
1. Start both servers
2. Open browser at localhost:3000
3. Login as doctor1

**[5 minutes demo]**
1. "This is SmartScan - AI-powered disease triage for rural healthcare"
2. Upload a chest X-ray
3. "AI analyzes in 30 seconds - MONAI + PyTorch"
4. Show Grad-CAM heatmap: "Red areas show where AI detected abnormality"
5. Point to urgency: "Automatic prioritization - High/Medium/Low"
6. Show recommendations: "Clinical guidance for doctors"
7. Go to Dashboard: "Sorted by urgency for smart triage"
8. Show analytics: "Track trends and patient outcomes"
9. Submit feedback: "Continuous learning from doctors"

**[1 minute impact]**
"In rural areas where 1 doctor serves 10,000 patients, SmartScan helps prioritize critical cases, reducing diagnostic time from hours to seconds. Lives saved through early detection."

## 📞 Need Help?

Check the main README.md for detailed documentation.

Happy Hacking! 🏥💻
