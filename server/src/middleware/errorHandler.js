"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFound = notFound;
exports.errorHandler = errorHandler;
const AppError_1 = require("../utils/AppError");
const logger_1 = require("../utils/logger");
function notFound(req, _res, next) {
    next(new AppError_1.AppError(`Route ${req.method} ${req.originalUrl} not found`, 404));
}
function errorHandler(err, _req, res, _next) {
    let statusCode = 500;
    let message = 'Internal server error';
    let errors;
    if (err instanceof AppError_1.AppError) {
        statusCode = err.statusCode;
        message = err.message;
    }
    else if (err.name === 'ValidationError') {
        statusCode = 422;
        message = 'Validation error';
        // Mongoose validation
        errors = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, [v.message]]));
    }
    else if (err.code === 11000) {
        statusCode = 409;
        message = 'Duplicate value — this record already exists.';
    }
    else if (err.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Invalid token';
    }
    else if (err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Token expired';
    }
    if (process.env.NODE_ENV !== 'test') {
        logger_1.logger.error(`[${statusCode}] ${message}`, { stack: err.stack });
    }
    res.status(statusCode).json({
        success: false,
        message,
        ...(errors && { errors }),
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
}
