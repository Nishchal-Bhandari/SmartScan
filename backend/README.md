# SmartScan Backend

## Environment Setup

For production deployment, create a `.env` file:

```env
SECRET_KEY=your-secret-key-here
FLASK_ENV=production
MAX_CONTENT_LENGTH=16777216
DATABASE_URL=sqlite:///smartscan.db
```

## API Documentation

### Authentication Endpoints

#### POST /api/login
Authenticate user and receive JWT token.

**Request:**
```json
{
  "username": "doctor1",
  "password": "pass123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "username": "doctor1"
}
```

### Scan Management Endpoints

#### POST /api/upload
Upload medical scan for AI analysis. Requires authentication.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Form Data:**
- `file`: Medical image file
- `patient_name`: Patient's full name
- `patient_id`: Optional patient identifier

**Response:**
```json
{
  "message": "Analysis complete",
  "result": {
    "id": "uuid",
    "disease_detected": "Pneumonia",
    "severity_score": 0.87,
    "urgency": "High",
    "heatmap_path": "heatmap.png",
    ...
  }
}
```

#### GET /api/results
Get all scan results, sorted by urgency.

**Query Parameters:**
- `patient_id`: Filter by patient ID (optional)

**Response:**
```json
{
  "results": [
    {
      "id": "uuid",
      "patient_name": "John Doe",
      "disease_detected": "Pneumonia",
      "urgency": "High",
      ...
    }
  ]
}
```

#### GET /api/result/:id
Get specific scan result by ID.

**Response:**
```json
{
  "result": {
    "id": "uuid",
    "patient_name": "John Doe",
    "disease_detected": "Pneumonia",
    "severity_score": 0.87,
    "urgency": "High",
    "recommendations": [...]
  }
}
```

#### POST /api/feedback
Submit doctor feedback for model improvement.

**Request:**
```json
{
  "result_id": "uuid",
  "feedback": "AI correctly identified pneumonia. Good confidence.",
  "correct_diagnosis": "",
  "rating": 5
}
```

#### GET /api/stats
Get dashboard statistics.

**Response:**
```json
{
  "total_scans": 42,
  "urgency_distribution": {
    "High": 8,
    "Medium": 15,
    "Low": 19
  },
  "disease_distribution": {
    "Pneumonia": 12,
    "Normal": 18,
    ...
  },
  "recent_scans": [...]
}
```

## Model Information

### Supported Diseases
1. Pneumonia
2. Lung Nodule
3. Tuberculosis
4. COVID-19
5. Tumor
6. Fracture
7. Pleural Effusion
8. Normal

### Image Preprocessing
- Resize to 224x224
- Grayscale conversion
- CLAHE enhancement
- Normalization [0, 1]

### Urgency Calculation
- **High**: Critical conditions with >70% confidence
- **Medium**: Moderate conditions or high conditions with 50-70% confidence
- **Low**: Minor conditions or low confidence

## Development

### Running Tests
```bash
python -m pytest tests/
```

### Adding New Disease Models
1. Update `model/monai_model.py` - add disease to `self.diseases`
2. Add recommendations in `_get_recommendations()`
3. Update Grad-CAM focus regions in `model/gradcam.py`
4. Retrain model (if using real MONAI models)

### Database Schema

**users.json**
```json
[
  {
    "username": "doctor1",
    "password": "pass123"
  }
]
```

**results.json**
```json
[
  {
    "id": "uuid",
    "timestamp": "2025-11-03T10:30:00",
    "patient_name": "John Doe",
    "patient_id": "P12345",
    "uploaded_by": "doctor1",
    "original_image": "filename.jpg",
    "disease_detected": "Pneumonia",
    "severity_score": 0.87,
    "urgency": "High",
    "heatmap_path": "heatmap.png",
    "details": "Clinical description",
    "recommendations": ["Rec 1", "Rec 2"]
  }
]
```

**feedback.json**
```json
[
  {
    "id": "uuid",
    "timestamp": "2025-11-03T10:35:00",
    "result_id": "result-uuid",
    "doctor": "doctor1",
    "feedback": "Accurate diagnosis",
    "correct_diagnosis": "",
    "rating": 5
  }
]
```

## Troubleshooting

### Issue: Port 5000 already in use
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Change port in app.py
app.run(port=5001)
```

### Issue: CORS errors
Ensure Flask-CORS is installed and configured:
```python
CORS(app)
```

### Issue: JWT token expired
Tokens expire after 24 hours. Re-login to get new token.

### Issue: Out of memory with large images
Adjust MAX_CONTENT_LENGTH in app.py or resize images before upload.
