/**
 * Central export file for all services
 * Organized by category for better maintainability
 */

// API Services - HTTP client and API endpoints
export * from './api';

// Database Services - Local database and persistence
export * from './database';

// Background Services - Background tasks and sync
export * from './background';

// Real-time Services - WebSocket and real-time communication
export * from './realtime';

// Legacy direct exports (for backward compatibility)
// These can be removed once all imports are updated to use categorized imports

// API Services
export { default as apiClient } from './api.service';
export { authService, default as authServiceDefault } from './auth.service';
export { attendanceService, default as attendanceServiceDefault } from './attendance.service';
export { default as expenseService } from './expense.service';
export { userService } from './user.service';
export { statsService, default as statsServiceDefault } from './stats.service';
export * from './location.service';

// Database Services
export * from './db';
export * from './seed';

// Background Services
export * from './background.task';
export * from './sync.service';

// Real-time Services
export * from './socket.service';
