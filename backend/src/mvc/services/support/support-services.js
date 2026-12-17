import {
    createSupport,
    getSupportById,
    getSupportByUser,
    getAllSupport,
    updateSupport,
    deleteSupport,
    getSupportStats
} from "../../database/db.support.js";

// Create support ticket (user)
const createSupportService = async (req) => {
    try {
        const userId = req.user?.id;
        const { subject, message } = req.body;

        if (!userId) {
            return {
                success: false,
                message: "User not authenticated",
                statusCode: 401
            };
        }

        if (!subject || !message) {
            return {
                success: false,
                message: "Subject and message are required",
                statusCode: 400
            };
        }

        const support = await createSupport({
            user: userId,
            subject: subject.trim(),
            message: message.trim(),
            status: "Open"
        });

        const populatedSupport = await getSupportById(support._id);

        return {
            success: true,
            message: "Support ticket created successfully",
            statusCode: 201,
            support: populatedSupport
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Get user's support tickets
const getMySupportService = async (req) => {
    try {
        const userId = req.user?.id;
        const { status, page, limit } = req.query;

        if (!userId) {
            return {
                success: false,
                message: "User not authenticated",
                statusCode: 401
            };
        }

        const result = await getSupportByUser(userId, {
            status,
            page: page || 1,
            limit: limit || 20
        });

        return {
            success: true,
            message: "Support tickets fetched successfully",
            statusCode: 200,
            data: result
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Get all support tickets (admin)
const getAllSupportService = async (req) => {
    try {
        const { status, userId, search, page, limit } = req.query;

        const result = await getAllSupport({
            status,
            userId,
            search,
            page: page || 1,
            limit: limit || 20
        });

        return {
            success: true,
            message: "Support tickets fetched successfully",
            statusCode: 200,
            data: result
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Get support ticket by ID
const getSupportByIdService = async (req) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id;
        const isAdmin = req.user?.isAdmin;

        const support = await getSupportById(id);

        if (!support) {
            return {
                success: false,
                message: "Support ticket not found",
                statusCode: 404
            };
        }

        // Check if user owns the ticket or is admin
        if (!isAdmin && support.user._id.toString() !== userId) {
            return {
                success: false,
                message: "Unauthorized access",
                statusCode: 403
            };
        }

        return {
            success: true,
            message: "Support ticket fetched successfully",
            statusCode: 200,
            support
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Respond to support ticket (admin)
const respondToSupportService = async (req) => {
    try {
        const { id } = req.params;
        const { adminResponse, status } = req.body;
        const adminId = req.user?.id;

        if (!adminId) {
            return {
                success: false,
                message: "Admin not authenticated",
                statusCode: 401
            };
        }

        const support = await getSupportById(id);
        if (!support) {
            return {
                success: false,
                message: "Support ticket not found",
                statusCode: 404
            };
        }

        const updateData = {
            adminResponse: adminResponse?.trim() || support.adminResponse,
            respondedBy: adminId,
            respondedAt: new Date()
        };

        if (status) {
            updateData.status = status;
        } else if (!support.adminResponse) {
            // Auto-update status if responding for first time
            updateData.status = 'In Progress';
        }

        const updatedSupport = await updateSupport(id, updateData);

        return {
            success: true,
            message: "Response added successfully",
            statusCode: 200,
            support: updatedSupport
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Update support ticket status (admin)
const updateSupportStatusService = async (req) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ['Open', 'In Progress', 'Resolved', 'Closed'];
        if (!status || !validStatuses.includes(status)) {
            return {
                success: false,
                message: "Invalid status. Must be one of: " + validStatuses.join(', '),
                statusCode: 400
            };
        }

        const support = await getSupportById(id);
        if (!support) {
            return {
                success: false,
                message: "Support ticket not found",
                statusCode: 404
            };
        }

        const updatedSupport = await updateSupport(id, { status });

        return {
            success: true,
            message: "Support ticket status updated successfully",
            statusCode: 200,
            support: updatedSupport
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Delete support ticket (admin)
const deleteSupportService = async (req) => {
    try {
        const { id } = req.params;

        const support = await getSupportById(id);
        if (!support) {
            return {
                success: false,
                message: "Support ticket not found",
                statusCode: 404
            };
        }

        await deleteSupport(id);

        return {
            success: true,
            message: "Support ticket deleted successfully",
            statusCode: 200
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

// Get support statistics (admin)
const getSupportStatsService = async (req) => {
    try {
        const stats = await getSupportStats();

        return {
            success: true,
            message: "Support statistics fetched successfully",
            statusCode: 200,
            data: stats
        };
    } catch (error) {
        return {
            success: false,
            statusCode: 500,
            message: error.message
        };
    }
};

export default {
    createSupportService,
    getMySupportService,
    getAllSupportService,
    getSupportByIdService,
    respondToSupportService,
    updateSupportStatusService,
    deleteSupportService,
    getSupportStatsService
};

