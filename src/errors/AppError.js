class AppError extends Error {
    constructor(message, status = 500) {
        super(message);
        this.status = status;
        this.isOperational = true;
    }

    static badRequest(message = 'Bad request') {
        return new AppError(message, 400);
    }

    static unauthorized(message = 'Unauthorized') {
        return new AppError(message, 401);
    }

    static notFound(message = 'Not found') {
        return new AppError(message, 404);
    }

    static internal(message = 'Internal server error') {
        return new AppError(message, 500);
    }
}

module.exports = AppError;
