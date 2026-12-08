
const {
    complaintSchema,
    resolveComplaintSchema
} = require('../validations/complaintValidation');

const {
    submitComplaint: createComplaint,
    getAllComplaints,
    resolveComplaint, getMyComplaints
} = require('../services/complaintService');


const submitComplaint = async (req, res) => {
    try {
        const { error } = complaintSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        const result = await createComplaint(
            req.user.id,
            req.user.role,
            req.body
        );

        return res.status(201).json(result);

    } catch (error) {
        console.error('Submit complaint error:', error.message);

        if (
            error.message === 'You cannot report your own account.' ||
            error.message === 'Reported customer or artisan account not found.' ||
            error.message === 'The booking does not belong to the complaint participants.'
        ) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to submit complaint.'
        });
    }
};


const getComplaints = async (req, res) => {
    try {
        const result = await getAllComplaints();

        return res.status(200).json(result);

    } catch (error) {
        console.error('Get complaints error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve complaints.'
        });
    }
};


const getMyComplaintsController = async (req, res) => {
    try {
        const result = await getMyComplaints(req.user.id);

        return res.status(200).json(result);

    } catch (error) {
        console.error('Get my complaints error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve your complaints.'
        });
    }
};


const resolve = async (req, res) => {
    try {
        const { error } = resolveComplaintSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        const complaintId = Number(req.params.complaintId);

        if (!Number.isInteger(complaintId) || complaintId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid complaint ID.'
            });
        }

        const result = await resolveComplaint(
            complaintId,
            req.body.status
        );

        return res.status(200).json(result);

    } catch (error) {
        console.error('Resolve complaint error:', error.message);

        if (error.message === 'Complaint not found.') {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        if (error.message === 'This complaint has already been resolved.') {
            return res.status(409).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to resolve complaint.'
        });
    }
};


module.exports = {
    submitComplaint,
    getComplaints,
    resolve, getMyComplaintsController
};
