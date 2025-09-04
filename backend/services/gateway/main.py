import os
import httpx
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import Dict, Any
import sys

# Add parent directory to path to import shared modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from shared.utils import auth_service


# Service URLs from environment
AUTH_SERVICE_URL = os.getenv("AUTH_SERVICE_URL", "http://localhost:8001")
PATIENT_SERVICE_URL = os.getenv("PATIENT_SERVICE_URL", "http://localhost:8002")
PRACTITIONER_SERVICE_URL = os.getenv("PRACTITIONER_SERVICE_URL", "http://localhost:8003")
SESSION_SERVICE_URL = os.getenv("SESSION_SERVICE_URL", "http://localhost:8004")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("Starting API Gateway...")
    yield
    # Shutdown
    print("Shutting down API Gateway...")


app = FastAPI(
    title="SocialSync API Gateway",
    description="API Gateway for SocialSync microservices",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:*", "http://127.0.0.1:*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Service routing configuration
SERVICE_ROUTES = {
    "/auth": AUTH_SERVICE_URL,
    "/patients": PATIENT_SERVICE_URL,
    "/practitioners": PRACTITIONER_SERVICE_URL,
    "/sessions": SESSION_SERVICE_URL,
}


def get_service_url(path: str) -> tuple[str, str]:
    """Determine which service to route to based on the path."""
    for prefix, service_url in SERVICE_ROUTES.items():
        if path.startswith(prefix):
            return service_url, path
    return None, None


async def forward_request(
    service_url: str,
    path: str,
    method: str,
    headers: dict,
    params: dict = None,
    json_data: dict = None,
    content: bytes = None
) -> httpx.Response:
    """Forward request to the appropriate microservice."""
    async with httpx.AsyncClient() as client:
        # Remove host header to avoid conflicts
        headers_to_forward = {k: v for k, v in headers.items() 
                             if k.lower() not in ['host', 'content-length']}
        
        try:
            response = await client.request(
                method=method,
                url=f"{service_url}{path}",
                headers=headers_to_forward,
                params=params,
                json=json_data,
                content=content,
                timeout=30.0
            )
            return response
        except httpx.TimeoutException:
            raise HTTPException(status_code=504, detail="Service timeout")
        except httpx.RequestError as e:
            raise HTTPException(status_code=503, detail=f"Service unavailable: {str(e)}")


@app.get("/")
async def root():
    """Gateway root endpoint."""
    return {
        "service": "API Gateway",
        "version": "1.0.0",
        "services": {
            "auth": f"{AUTH_SERVICE_URL}/health",
            "patient": f"{PATIENT_SERVICE_URL}/health",
            "practitioner": f"{PRACTITIONER_SERVICE_URL}/health",
            "session": f"{SESSION_SERVICE_URL}/health",
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint for the gateway."""
    # Check health of all services
    services_health = {}
    
    async with httpx.AsyncClient() as client:
        for service_name, service_url in [
            ("auth", AUTH_SERVICE_URL),
            ("patient", PATIENT_SERVICE_URL),
            ("practitioner", PRACTITIONER_SERVICE_URL),
            ("session", SESSION_SERVICE_URL),
        ]:
            try:
                response = await client.get(f"{service_url}/health", timeout=5.0)
                services_health[service_name] = response.status_code == 200
            except:
                services_health[service_name] = False
    
    all_healthy = all(services_health.values())
    
    return {
        "status": "healthy" if all_healthy else "degraded",
        "service": "gateway",
        "services": services_health
    }


# Auth endpoints
@app.post("/auth/register")
async def register(request: Request):
    """Forward registration to auth service."""
    json_data = await request.json()
    response = await forward_request(
        AUTH_SERVICE_URL,
        "/register",
        "POST",
        dict(request.headers),
        json_data=json_data
    )
    return JSONResponse(content=response.json(), status_code=response.status_code)


@app.post("/auth/login")
async def login(request: Request):
    """Forward login to auth service."""
    json_data = await request.json()
    response = await forward_request(
        AUTH_SERVICE_URL,
        "/login",
        "POST",
        dict(request.headers),
        json_data=json_data
    )
    return JSONResponse(content=response.json(), status_code=response.status_code)


@app.post("/auth/refresh")
async def refresh(request: Request):
    """Forward token refresh to auth service."""
    json_data = await request.json()
    response = await forward_request(
        AUTH_SERVICE_URL,
        "/refresh",
        "POST",
        dict(request.headers),
        json_data=json_data
    )
    return JSONResponse(content=response.json(), status_code=response.status_code)


@app.get("/auth/me")
async def get_current_user(request: Request):
    """Forward current user request to auth service."""
    response = await forward_request(
        AUTH_SERVICE_URL,
        "/me",
        "GET",
        dict(request.headers)
    )
    return JSONResponse(content=response.json(), status_code=response.status_code)


@app.post("/auth/change-password")
async def change_password(request: Request):
    """Forward change password request to auth service."""
    json_data = await request.json()
    response = await forward_request(
        AUTH_SERVICE_URL,
        "/change-password",
        "POST",
        dict(request.headers),
        json_data=json_data
    )
    return JSONResponse(content=response.json(), status_code=response.status_code)


@app.post("/auth/logout")
async def logout(request: Request):
    """Forward logout request to auth service."""
    response = await forward_request(
        AUTH_SERVICE_URL,
        "/logout",
        "POST",
        dict(request.headers)
    )
    return JSONResponse(content=response.json(), status_code=response.status_code)


# Generic proxy for all other endpoints
@app.api_route("/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"])
async def proxy_request(request: Request, path: str):
    """Proxy requests to appropriate microservices."""
    service_url, _ = get_service_url(f"/{path}")
    
    if not service_url:
        raise HTTPException(status_code=404, detail="Endpoint not found")
    
    # Get request data
    json_data = None
    content = None
    
    if request.method in ["POST", "PUT", "PATCH"]:
        content_type = request.headers.get("content-type", "")
        if "application/json" in content_type:
            json_data = await request.json()
        else:
            content = await request.body()
    
    # Forward the request
    response = await forward_request(
        service_url,
        f"/{path}",
        request.method,
        dict(request.headers),
        params=dict(request.query_params),
        json_data=json_data,
        content=content
    )
    
    # Return the response
    return JSONResponse(
        content=response.json() if response.headers.get("content-type", "").startswith("application/json") else response.text,
        status_code=response.status_code,
        headers=dict(response.headers)
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)