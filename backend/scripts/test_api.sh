#!/bin/bash

# SocialSync API Testing Script
# This script tests all API endpoints systematically

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
BASE_URL="${BASE_URL:-http://localhost:8000}"
TEST_EMAIL="test_$(date +%s)@example.com"
TEST_PASSWORD="TestPassword123!"
ACCESS_TOKEN=""
REFRESH_TOKEN=""
USER_ID=""
PATIENT_ID=""
PRACTITIONER_ID=""
SESSION_ID=""

# Test results
TESTS_PASSED=0
TESTS_FAILED=0

# Function to print colored output
print_status() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✅ PASSED${NC}: $2"
        ((TESTS_PASSED++))
    else
        echo -e "${RED}❌ FAILED${NC}: $2"
        ((TESTS_FAILED++))
    fi
}

print_header() {
    echo -e "\n${BLUE}════════════════════════════════════════${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}════════════════════════════════════════${NC}"
}

print_test() {
    echo -e "\n${YELLOW}Testing: $1${NC}"
}

# Function to make API request and check response
test_endpoint() {
    local method=$1
    local endpoint=$2
    local expected_status=$3
    local data=$4
    local description=$5
    
    print_test "$description"
    
    # Build curl command
    if [ "$method" == "GET" ] || [ "$method" == "DELETE" ]; then
        if [ -n "$ACCESS_TOKEN" ]; then
            response=$(curl -s -w "\n%{http_code}" -X $method \
                -H "Authorization: Bearer $ACCESS_TOKEN" \
                "$BASE_URL$endpoint")
        else
            response=$(curl -s -w "\n%{http_code}" -X $method "$BASE_URL$endpoint")
        fi
    else
        if [ -n "$ACCESS_TOKEN" ]; then
            response=$(curl -s -w "\n%{http_code}" -X $method \
                -H "Content-Type: application/json" \
                -H "Authorization: Bearer $ACCESS_TOKEN" \
                -d "$data" \
                "$BASE_URL$endpoint")
        else
            response=$(curl -s -w "\n%{http_code}" -X $method \
                -H "Content-Type: application/json" \
                -d "$data" \
                "$BASE_URL$endpoint")
        fi
    fi
    
    # Extract status code and body
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" == "$expected_status" ]; then
        print_status 0 "$description (Status: $http_code)"
        echo "Response: $(echo $body | jq -c '.' 2>/dev/null || echo $body)"
        return 0
    else
        print_status 1 "$description (Expected: $expected_status, Got: $http_code)"
        echo "Response: $(echo $body | jq -c '.' 2>/dev/null || echo $body)"
        return 1
    fi
}

# Check if services are running
check_services() {
    print_header "CHECKING SERVICES"
    
    print_test "API Gateway Health"
    
    # Try multiple times with timeout
    for i in {1..3}; do
        response=$(curl -s -w "\n%{http_code}" --connect-timeout 5 "$BASE_URL/health" 2>/dev/null)
        http_code=$(echo "$response" | tail -n1)
        
        if [ "$http_code" == "200" ]; then
            print_status 0 "API Gateway is running"
            echo "$response" | sed '$d' | jq '.' 2>/dev/null || echo "$response" | sed '$d'
            return 0
        fi
        
        echo "Attempt $i/3 failed. Retrying..."
        sleep 2
    done
    
    # If gateway fails, try direct service access
    echo -e "${YELLOW}API Gateway not responding. Trying direct service access...${NC}"
    
    # Check if PostgreSQL is accessible
    nc -zv localhost 5432 2>/dev/null
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ PostgreSQL is running on port 5432${NC}"
    else
        echo -e "${RED}✗ PostgreSQL is not accessible${NC}"
    fi
    
    # Check individual services
    for port in 8000 8001 8002 8003 8004; do
        nc -zv localhost $port 2>/dev/null
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✓ Service on port $port is accessible${NC}"
        else
            echo -e "${YELLOW}✗ Service on port $port is not accessible${NC}"
        fi
    done
    
    echo -e "\n${YELLOW}Services may still be starting up. You can either:${NC}"
    echo -e "1. Wait a moment and run the test again"
    echo -e "2. Check logs with: ${BLUE}make logs${NC}"
    echo -e "3. Restart services with: ${BLUE}make restart${NC}"
    
    # Ask if user wants to continue anyway
    read -p "Continue testing anyway? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
}

# Test Authentication Service
test_auth_service() {
    print_header "AUTHENTICATION SERVICE TESTS"
    
    # Register new user
    register_data='{
        "first_name": "Test",
        "middle_name": "API",
        "last_name": "User",
        "email_address": "'$TEST_EMAIL'",
        "password": "'$TEST_PASSWORD'",
        "dob": "1990-01-01",
        "sex": "Male",
        "country": "USA",
        "street_address": "123 Test Street",
        "city": "Test City",
        "state": "TS",
        "zip_code": "12345"
    }'
    
    print_test "User Registration"
    response=$(curl -s -w "\n%{http_code}" -X POST \
        -H "Content-Type: application/json" \
        -d "$register_data" \
        "$BASE_URL/auth/register")
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" == "201" ]; then
        print_status 0 "User Registration (Status: $http_code)"
        ACCESS_TOKEN=$(echo "$body" | jq -r '.access_token')
        REFRESH_TOKEN=$(echo "$body" | jq -r '.refresh_token')
        USER_ID=$(echo "$body" | jq -r '.user.user_id')
        echo "User ID: $USER_ID"
        echo "Access Token: ${ACCESS_TOKEN:0:20}..."
    else
        print_status 1 "User Registration (Expected: 201, Got: $http_code)"
        echo "Response: $body"
    fi
    
    # Login
    login_data='{
        "email": "'$TEST_EMAIL'",
        "password": "'$TEST_PASSWORD'"
    }'
    
    test_endpoint "POST" "/auth/login" "200" "$login_data" "User Login"
    
    # Get current user
    test_endpoint "GET" "/auth/me" "200" "" "Get Current User"
    
    # Change password
    change_password_data='{
        "old_password": "'$TEST_PASSWORD'",
        "new_password": "NewPassword456!"
    }'
    test_endpoint "POST" "/auth/change-password" "200" "$change_password_data" "Change Password"
    
    # Refresh token
    refresh_data='{
        "refresh_token": "'$REFRESH_TOKEN'"
    }'
    
    print_test "Token Refresh"
    response=$(curl -s -w "\n%{http_code}" -X POST \
        -H "Content-Type: application/json" \
        -d "$refresh_data" \
        "$BASE_URL/auth/refresh")
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" == "200" ]; then
        print_status 0 "Token Refresh (Status: $http_code)"
        ACCESS_TOKEN=$(echo "$body" | jq -r '.access_token')
        echo "New Access Token: ${ACCESS_TOKEN:0:20}..."
    else
        print_status 1 "Token Refresh (Expected: 200, Got: $http_code)"
    fi
    
    # Logout
    test_endpoint "POST" "/auth/logout" "200" "" "User Logout"
}

# Test Patient Service
test_patient_service() {
    print_header "PATIENT SERVICE TESTS"
    
    # Create patient
    patient_data='{
        "user_id": '$USER_ID',
        "enrollment_date": "2024-01-01"
    }'
    
    print_test "Create Patient"
    response=$(curl -s -w "\n%{http_code}" -X POST \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $ACCESS_TOKEN" \
        -d "$patient_data" \
        "$BASE_URL/patients")
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" == "201" ]; then
        print_status 0 "Create Patient (Status: $http_code)"
        PATIENT_ID=$(echo "$body" | jq -r '.patient_id')
        echo "Patient ID: $PATIENT_ID"
    else
        # Might fail due to permissions, try to get existing
        print_status 1 "Create Patient (Expected: 201, Got: $http_code)"
    fi
    
    # List patients
    test_endpoint "GET" "/patients?page=1&per_page=5" "200" "" "List Patients"
    
    # Get specific patient
    if [ -n "$PATIENT_ID" ]; then
        test_endpoint "GET" "/patients/$PATIENT_ID" "200" "" "Get Patient Details"
    fi
    
    # Update patient
    update_patient_data='{
        "enrollment_date": "2024-02-01"
    }'
    if [ -n "$PATIENT_ID" ]; then
        test_endpoint "PUT" "/patients/$PATIENT_ID" "200" "$update_patient_data" "Update Patient"
    fi
}

# Test Practitioner Service
test_practitioner_service() {
    print_header "PRACTITIONER SERVICE TESTS"
    
    # List practitioners
    test_endpoint "GET" "/practitioners?page=1&per_page=5" "200" "" "List Practitioners"
    
    # Get practitioner (if exists)
    print_test "Get Practitioner Details"
    response=$(curl -s -w "\n%{http_code}" -X GET \
        -H "Authorization: Bearer $ACCESS_TOKEN" \
        "$BASE_URL/practitioners/1")
    
    http_code=$(echo "$response" | tail -n1)
    if [ "$http_code" == "200" ]; then
        print_status 0 "Get Practitioner Details (Status: $http_code)"
        PRACTITIONER_ID=1
    else
        print_status 1 "Get Practitioner Details (No practitioners found)"
    fi
}

# Test Session Service
test_session_service() {
    print_header "SESSION SERVICE TESTS"
    
    # Check availability
    availability_data='{
        "practitioner_id": 1,
        "session_date": "2024-03-01",
        "start_time": "10:00:00",
        "end_time": "11:00:00"
    }'
    test_endpoint "POST" "/sessions/check-availability" "200" "$availability_data" "Check Session Availability"
    
    # Create session (if we have patient and practitioner)
    if [ -n "$PATIENT_ID" ] && [ -n "$PRACTITIONER_ID" ]; then
        session_data='{
            "patient_id": '$PATIENT_ID',
            "practitioner_id": '$PRACTITIONER_ID',
            "session_date": "2024-03-01",
            "session_start_time": "10:00:00",
            "session_end_time": "11:00:00"
        }'
        
        print_test "Create Session"
        response=$(curl -s -w "\n%{http_code}" -X POST \
            -H "Content-Type: application/json" \
            -H "Authorization: Bearer $ACCESS_TOKEN" \
            -d "$session_data" \
            "$BASE_URL/sessions")
        
        http_code=$(echo "$response" | tail -n1)
        body=$(echo "$response" | sed '$d')
        
        if [ "$http_code" == "201" ]; then
            print_status 0 "Create Session (Status: $http_code)"
            SESSION_ID=$(echo "$body" | jq -r '.session_id')
            echo "Session ID: $SESSION_ID"
        else
            print_status 1 "Create Session (Expected: 201, Got: $http_code)"
        fi
    fi
    
    # List sessions
    test_endpoint "GET" "/sessions?page=1&per_page=5" "200" "" "List Sessions"
    
    # Get specific session
    if [ -n "$SESSION_ID" ]; then
        test_endpoint "GET" "/sessions/$SESSION_ID" "200" "" "Get Session Details"
        
        # Update session
        update_session_data='{
            "session_start_time": "14:00:00",
            "session_end_time": "15:00:00"
        }'
        test_endpoint "PUT" "/sessions/$SESSION_ID" "200" "$update_session_data" "Update Session"
    fi
}

# Test error handling
test_error_handling() {
    print_header "ERROR HANDLING TESTS"
    
    # Invalid endpoint
    test_endpoint "GET" "/invalid/endpoint" "404" "" "404 Not Found"
    
    # Unauthorized request
    TEMP_TOKEN=$ACCESS_TOKEN
    ACCESS_TOKEN=""
    test_endpoint "GET" "/patients" "403" "" "403 Forbidden (No Auth)"
    ACCESS_TOKEN=$TEMP_TOKEN
    
    # Invalid token
    TEMP_TOKEN=$ACCESS_TOKEN
    ACCESS_TOKEN="invalid.token.here"
    test_endpoint "GET" "/auth/me" "401" "" "401 Unauthorized (Invalid Token)"
    ACCESS_TOKEN=$TEMP_TOKEN
    
    # Validation error
    invalid_data='{
        "email": "not-an-email",
        "password": "123"
    }'
    test_endpoint "POST" "/auth/login" "422" "$invalid_data" "422 Validation Error"
}

# Performance test
test_performance() {
    print_header "PERFORMANCE TESTS"
    
    print_test "Response Time Test (10 requests)"
    
    total_time=0
    for i in {1..10}; do
        start_time=$(date +%s%N)
        curl -s -o /dev/null "$BASE_URL/health"
        end_time=$(date +%s%N)
        elapsed=$((($end_time - $start_time)/1000000))
        total_time=$(($total_time + $elapsed))
        echo -n "."
    done
    echo
    
    avg_time=$(($total_time / 10))
    if [ $avg_time -lt 100 ]; then
        print_status 0 "Average response time: ${avg_time}ms (Good)"
    elif [ $avg_time -lt 500 ]; then
        print_status 0 "Average response time: ${avg_time}ms (Acceptable)"
    else
        print_status 1 "Average response time: ${avg_time}ms (Slow)"
    fi
}

# Cleanup function
cleanup() {
    print_header "CLEANUP"
    
    # Delete created test data
    if [ -n "$SESSION_ID" ]; then
        test_endpoint "DELETE" "/sessions/$SESSION_ID" "204" "" "Delete Test Session"
    fi
    
    if [ -n "$PATIENT_ID" ]; then
        test_endpoint "DELETE" "/patients/$PATIENT_ID" "204" "" "Delete Test Patient"
    fi
    
    echo -e "\n${YELLOW}Note: Test user remains in database for manual verification${NC}"
}

# Main execution
main() {
    echo -e "${BLUE}╔══════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║     SocialSync API Test Suite        ║${NC}"
    echo -e "${BLUE}╚══════════════════════════════════════╝${NC}"
    echo -e "Base URL: ${BASE_URL}"
    echo -e "Test Email: ${TEST_EMAIL}"
    echo -e "Starting tests...\n"
    
    # Check if jq is installed
    if ! command -v jq &> /dev/null; then
        echo -e "${YELLOW}Warning: jq is not installed. JSON output will not be formatted.${NC}"
        echo -e "Install with: ${BLUE}brew install jq${NC} (macOS) or ${BLUE}apt-get install jq${NC} (Linux)"
    fi
    
    # Run tests
    check_services
    test_auth_service
    test_patient_service
    test_practitioner_service
    test_session_service
    test_error_handling
    test_performance
    cleanup
    
    # Print summary
    print_header "TEST SUMMARY"
    echo -e "${GREEN}Tests Passed: ${TESTS_PASSED}${NC}"
    echo -e "${RED}Tests Failed: ${TESTS_FAILED}${NC}"
    
    if [ $TESTS_FAILED -eq 0 ]; then
        echo -e "\n${GREEN}╔══════════════════════════════════════╗${NC}"
        echo -e "${GREEN}║    All Tests Passed Successfully!    ║${NC}"
        echo -e "${GREEN}╚══════════════════════════════════════╝${NC}"
        exit 0
    else
        echo -e "\n${RED}╔══════════════════════════════════════╗${NC}"
        echo -e "${RED}║     Some Tests Failed - Review Above  ║${NC}"
        echo -e "${RED}╚══════════════════════════════════════╝${NC}"
        exit 1
    fi
}

# Run main function
main