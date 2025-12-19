"""
Audit Middleware
Writes audit logs for sensitive operations
"""
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from datetime import datetime
import json

# TODO: Integrate with database audit_logs table
# from app.database import get_db
# from app.models.audit import AuditLog

class AuditMiddleware(BaseHTTPMiddleware):
    """Middleware for audit logging"""
    
    # List of endpoints that require audit logging
    AUDIT_ENDPOINTS = [
        "/api/v1/reports/submit",
        "/api/v1/hospital/adr",
        "/api/v1/validations",
    ]
    
    async def dispatch(self, request: Request, call_next):
        # Check if endpoint requires audit logging
        if any(request.url.path.startswith(endpoint) for endpoint in self.AUDIT_ENDPOINTS):
            # TODO: Get user ID from auth context
            user_id = getattr(request.state, "user_id", "anonymous")
            
            # Log audit event
            audit_data = {
                "request_id": getattr(request.state, "request_id", None),
                "user_id": user_id,
                "endpoint": request.url.path,
                "method": request.method,
                "timestamp": datetime.now().isoformat(),
                "ip_address": request.client.host if request.client else None
            }
            
            # TODO: Write to audit_logs table
            # async with get_db() as db:
            #     audit_log = AuditLog(**audit_data)
            #     db.add(audit_log)
            #     db.commit()
            
            print(f"AUDIT: {json.dumps(audit_data)}")
        
        response = await call_next(request)
        return response

