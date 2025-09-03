# Demo backend server without MySQL dependency
import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from dotenv import load_dotenv
from datetime import datetime

# Load environment variables
load_dotenv()

app = Flask(__name__)
bcrypt = Bcrypt(app)

# Enable CORS for the Electron app
CORS(app, origins=["http://localhost:5173", "http://localhost:*", "http://127.0.0.1:*"])

# Demo in-memory storage (replace with database in production)
demo_users = {
    "demo@example.com": {
        "id": "1",
        "email": "demo@example.com",
        "password": bcrypt.generate_password_hash("demo123").decode('utf-8'),
        "first_name": "Demo",
        "last_name": "User",
        "role": "therapist",
        "created_at": datetime.now().isoformat()
    }
}

# Health check endpoint
@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "healthy",
        "message": "Backend is running in demo mode (no database)",
        "timestamp": datetime.now().isoformat()
    }), 200

# Login endpoint
@app.route('/login', methods=['POST', 'OPTIONS'])
def login():
    if request.method == 'OPTIONS':
        return '', 204
        
    data = request.json
    email = data.get('email')
    password = data.get('password')
    
    # Check if user exists
    if email in demo_users:
        user = demo_users[email]
        # Verify password
        if bcrypt.check_password_hash(user['password'], password):
            # Return user data without password
            user_data = {k: v for k, v in user.items() if k != 'password'}
            return jsonify({
                "token": "demo-token-" + user['id'],
                "user": user_data,
                "message": "Login successful"
            }), 200
    
    return jsonify({"message": "Invalid credentials"}), 401

# Register endpoint
@app.route('/register', methods=['POST', 'OPTIONS'])
def register():
    if request.method == 'OPTIONS':
        return '', 204
        
    data = request.json
    email = data.get('email')
    password = data.get('password')
    first_name = data.get('first_name', 'New')
    last_name = data.get('last_name', 'User')
    
    # Check if user already exists
    if email in demo_users:
        return jsonify({"message": "User already exists"}), 400
    
    # Create new user
    user_id = str(len(demo_users) + 1)
    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    
    new_user = {
        "id": user_id,
        "email": email,
        "password": hashed_password,
        "first_name": first_name,
        "last_name": last_name,
        "role": "therapist",
        "created_at": datetime.now().isoformat()
    }
    
    demo_users[email] = new_user
    
    # Return user data without password
    user_data = {k: v for k, v in new_user.items() if k != 'password'}
    return jsonify({
        "token": "demo-token-" + user_id,
        "user": user_data,
        "message": "Registration successful"
    }), 201

# User info endpoint
@app.route('/user_info', methods=['GET'])
def user_info():
    # In demo mode, just return the first user
    if demo_users:
        first_user = list(demo_users.values())[0]
        user_data = {k: v for k, v in first_user.items() if k != 'password'}
        return jsonify(user_data), 200
    
    return jsonify({"message": "No user found"}), 404

# Patients endpoint (demo data)
@app.route('/patients', methods=['GET'])
def get_patients():
    demo_patients = [
        {
            "id": "1",
            "name": "John Doe",
            "age": 25,
            "diagnosis": "Anxiety",
            "last_session": "2024-01-15"
        },
        {
            "id": "2",
            "name": "Jane Smith",
            "age": 30,
            "diagnosis": "Depression",
            "last_session": "2024-01-14"
        }
    ]
    return jsonify(demo_patients), 200

# Sessions endpoint (demo data)
@app.route('/sessions', methods=['GET'])
def get_sessions():
    demo_sessions = [
        {
            "id": "1",
            "patient_name": "John Doe",
            "date": "2024-01-15",
            "duration": "60 min",
            "status": "completed"
        },
        {
            "id": "2",
            "patient_name": "Jane Smith",
            "date": "2024-01-14",
            "duration": "45 min",
            "status": "completed"
        }
    ]
    return jsonify(demo_sessions), 200

if __name__ == '__main__':
    port = int(os.getenv('PORT', 8081))
    print(f"\n{'='*50}")
    print(f"SocialSync Backend (Demo Mode)")
    print(f"{'='*50}")
    print(f"Server starting on http://127.0.0.1:{port}")
    print(f"Demo login credentials:")
    print(f"  Email: demo@example.com")
    print(f"  Password: demo123")
    print(f"{'='*50}\n")
    
    app.run(host='127.0.0.1', port=port, debug=True)