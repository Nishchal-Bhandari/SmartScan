"""
SmartScan Backend API
AI-Powered Disease Prioritization System
"""

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
import jwt
import datetime
import os
import json
import uuid
from functools import wraps

# Import our custom modules
from model.monai_model import analyze_image
from model.gradcam import generate_heatmap

app = Flask(__name__)
app.config['SECRET_KEY'] = 'smartscan-secret-key-2025'
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['HEATMAP_FOLDER'] = 'static/heatmaps'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

# Enable CORS for frontend communication
CORS(app)

# Create necessary directories
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
os.makedirs(app.config['HEATMAP_FOLDER'], exist_ok=True)
os.makedirs('data', exist_ok=True)

# Allowed file extensions
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'dcm', 'nii', 'gz'}

def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def load_json_file(filepath):
    """Load JSON file with error handling"""
    try:
        with open(filepath, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return []
    except json.JSONDecodeError:
        return []

def save_json_file(filepath, data):
    """Save data to JSON file"""
    with open(filepath, 'w') as f:
        json.dump(data, f, indent=2)

def token_required(f):
    """Decorator to protect routes with JWT authentication"""
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        
        try:
            # Remove 'Bearer ' prefix if present
            if token.startswith('Bearer '):
                token = token.split(' ')[1]
            
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = data['username']
        except jwt.ExpiredSignatureError:
            return jsonify({'message': 'Token has expired!'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'message': 'Token is invalid!'}), 401
        
        return f(current_user, *args, **kwargs)
    
    return decorated

@app.route('/api/login', methods=['POST'])
def login():
    """
    Authenticate user and return JWT token
    Expected JSON: {"username": "doctor1", "password": "pass123"}
    """
    data = request.get_json()
    
    print(f"[DEBUG] Login attempt - Data received: {data}")
    
    if not data or not data.get('username') or not data.get('password'):
        print("[DEBUG] Missing credentials")
        return jsonify({'message': 'Missing credentials'}), 400
    
    # Load users from JSON
    users = load_json_file('data/users.json')
    print(f"[DEBUG] Loaded users: {users}")
    
    # Find matching user
    user = next((u for u in users if u['username'] == data['username'] and u['password'] == data['password']), None)
    print(f"[DEBUG] User found: {user}")
    
    if user:
        # Generate JWT token
        token = jwt.encode({
            'username': data['username'],
            'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }, app.config['SECRET_KEY'], algorithm="HS256")
        
        return jsonify({
            'message': 'Login successful',
            'token': token,
            'username': data['username']
        }), 200
    
    return jsonify({'message': 'Invalid credentials'}), 401

@app.route('/api/upload', methods=['POST'])
@token_required
def upload_scan(current_user):
    """
    Upload and analyze medical scan
    Returns AI analysis results with heatmap
    """
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    patient_name = request.form.get('patient_name', 'Unknown')
    patient_id = request.form.get('patient_id', str(uuid.uuid4())[:8])
    
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if file and allowed_file(file.filename):
        # Secure filename and save
        filename = secure_filename(file.filename)
        unique_filename = f"{uuid.uuid4().hex}_{filename}"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], unique_filename)
        file.save(filepath)
        
        try:
            # Run AI analysis
            analysis_result = analyze_image(filepath)
            
            # Generate Grad-CAM heatmap
            heatmap_filename = f"{uuid.uuid4().hex}_heatmap.png"
            heatmap_path = os.path.join(app.config['HEATMAP_FOLDER'], heatmap_filename)
            generate_heatmap(filepath, heatmap_path, analysis_result)
            
            # Create result object
            result = {
                'id': str(uuid.uuid4()),
                'timestamp': datetime.datetime.now().isoformat(),
                'patient_name': patient_name,
                'patient_id': patient_id,
                'uploaded_by': current_user,
                'original_image': unique_filename,
                'disease_detected': analysis_result['disease'],
                'severity_score': analysis_result['confidence'],
                'urgency': analysis_result['urgency'],
                'heatmap_path': heatmap_filename,
                'details': analysis_result.get('details', ''),
                'recommendations': analysis_result.get('recommendations', [])
            }
            
            # Save to results.json
            results = load_json_file('data/results.json')
            results.append(result)
            save_json_file('data/results.json', results)
            
            return jsonify({
                'message': 'Analysis complete',
                'result': result
            }), 200
            
        except Exception as e:
            return jsonify({'error': f'Analysis failed: {str(e)}'}), 500
    
    return jsonify({'error': 'Invalid file type'}), 400

@app.route('/api/results', methods=['GET'])
@token_required
def get_results(current_user):
    """Get all scan results (optionally filtered by patient_id)"""
    patient_id = request.args.get('patient_id')
    
    results = load_json_file('data/results.json')
    
    if patient_id:
        results = [r for r in results if r.get('patient_id') == patient_id]
    
    # Sort by urgency: High > Medium > Low
    urgency_order = {'High': 0, 'Medium': 1, 'Low': 2}
    results.sort(key=lambda x: urgency_order.get(x.get('urgency', 'Low'), 3))
    
    return jsonify({'results': results}), 200

@app.route('/api/result/<result_id>', methods=['GET'])
@token_required
def get_result(current_user, result_id):
    """Get specific scan result by ID"""
    results = load_json_file('data/results.json')
    result = next((r for r in results if r['id'] == result_id), None)
    
    if result:
        return jsonify({'result': result}), 200
    
    return jsonify({'error': 'Result not found'}), 404

@app.route('/api/feedback', methods=['POST'])
@token_required
def submit_feedback(current_user):
    """
    Submit doctor feedback for model improvement
    Expected JSON: {"result_id": "...", "feedback": "...", "correct_diagnosis": "..."}
    """
    data = request.get_json()
    
    if not data or not data.get('result_id') or not data.get('feedback'):
        return jsonify({'error': 'Missing required fields'}), 400
    
    feedback_entry = {
        'id': str(uuid.uuid4()),
        'timestamp': datetime.datetime.now().isoformat(),
        'result_id': data['result_id'],
        'doctor': current_user,
        'feedback': data['feedback'],
        'correct_diagnosis': data.get('correct_diagnosis', ''),
        'rating': data.get('rating', 0)
    }
    
    # Load and save feedback
    feedback_file = 'data/feedback.json'
    feedbacks = load_json_file(feedback_file)
    feedbacks.append(feedback_entry)
    save_json_file(feedback_file, feedbacks)
    
    return jsonify({'message': 'Feedback submitted successfully'}), 200

@app.route('/api/stats', methods=['GET'])
@token_required
def get_stats(current_user):
    """Get dashboard statistics"""
    results = load_json_file('data/results.json')
    
    total_scans = len(results)
    high_urgency = len([r for r in results if r.get('urgency') == 'High'])
    medium_urgency = len([r for r in results if r.get('urgency') == 'Medium'])
    low_urgency = len([r for r in results if r.get('urgency') == 'Low'])
    
    # Disease distribution
    diseases = {}
    for r in results:
        disease = r.get('disease_detected', 'Unknown')
        diseases[disease] = diseases.get(disease, 0) + 1
    
    return jsonify({
        'total_scans': total_scans,
        'urgency_distribution': {
            'High': high_urgency,
            'Medium': medium_urgency,
            'Low': low_urgency
        },
        'disease_distribution': diseases,
        'recent_scans': results[-5:][::-1] if results else []
    }), 200

@app.route('/uploads/<filename>')
def uploaded_file(filename):
    """Serve uploaded images"""
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

@app.route('/static/heatmaps/<filename>')
def heatmap_file(filename):
    """Serve generated heatmaps"""
    return send_from_directory(app.config['HEATMAP_FOLDER'], filename)

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'service': 'SmartScan API'}), 200

if __name__ == '__main__':
    # Initialize users.json if it doesn't exist
    if not os.path.exists('data/users.json'):
        default_users = [
            {"username": "doctor1", "password": "pass123"},
            {"username": "nurse2", "password": "medcare"},
            {"username": "admin", "password": "admin123"}
        ]
        save_json_file('data/users.json', default_users)
    
    # Initialize results.json if it doesn't exist
    if not os.path.exists('data/results.json'):
        save_json_file('data/results.json', [])
    
    # Initialize feedback.json if it doesn't exist
    if not os.path.exists('data/feedback.json'):
        save_json_file('data/feedback.json', [])
    
    print("🚀 SmartScan Backend Starting...")
    print("📊 API available at: http://localhost:5000")
    print("🔒 Default users: doctor1/pass123, nurse2/medcare, admin/admin123")
    app.run(debug=True, host='0.0.0.0', port=5000)
