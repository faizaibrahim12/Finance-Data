import FinancialRecord from '../models/FinancialRecord.js';

// @desc    Create a new financial record
// @route   POST /api/records
// @access  Private/Analyst, Admin
export const createRecord = async (req, res, next) => {
  try {
    const { amount, type, category, date, description, notes } = req.body;

    const record = await FinancialRecord.create({
      userId: req.user._id,
      amount,
      type,
      category,
      date: date || new Date(),
      description,
      notes
    });

    res.status(201).json({
      success: true,
      message: 'Financial record created successfully',
      data: record
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all financial records (with filtering)
// @route   GET /api/records
// @access  Private (All authenticated users)
export const getRecords = async (req, res, next) => {
  try {
    const { type, category, startDate, endDate, page = 1, limit = 10, sort = '-date' } = req.query;

    // Build filter
    const filter = { userId: req.user._id };

    if (type) filter.type = type;
    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    // Pagination
    const skip = (page - 1) * limit;

    const records = await FinancialRecord.find(filter)
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .sort(sort);

    const total = await FinancialRecord.countDocuments(filter);

    res.status(200).json({
      success: true,
      message: 'Records retrieved successfully',
      data: {
        records,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get financial record by ID
// @route   GET /api/records/:id
// @access  Private (Owner or Admin)
export const getRecordById = async (req, res, next) => {
  try {
    const record = await FinancialRecord.findById(req.params.id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found'
      });
    }

    // Check ownership (unless admin)
    if (req.user.role !== 'admin' && record.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this record'
      });
    }

    res.status(200).json({
      success: true,
      data: record
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update financial record
// @route   PUT /api/records/:id
// @access  Private (Owner or Admin)
export const updateRecord = async (req, res, next) => {
  try {
    const record = await FinancialRecord.findById(req.params.id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found'
      });
    }

    // Check ownership (unless admin)
    if (req.user.role !== 'admin' && record.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this record'
      });
    }

    // Update fields
    const { amount, type, category, date, description, notes } = req.body;
    record.amount = amount !== undefined ? amount : record.amount;
    record.type = type || record.type;
    record.category = category || record.category;
    record.date = date || record.date;
    record.description = description !== undefined ? description : record.description;
    record.notes = notes !== undefined ? notes : record.notes;

    await record.save();

    res.status(200).json({
      success: true,
      message: 'Record updated successfully',
      data: record
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete financial record
// @route   DELETE /api/records/:id
// @access  Private (Owner or Admin)
export const deleteRecord = async (req, res, next) => {
  try {
    const record = await FinancialRecord.findById(req.params.id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found'
      });
    }

    // Check ownership (unless admin)
    if (req.user.role !== 'admin' && record.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this record'
      });
    }

    await record.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Record deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get records by category
// @route   GET /api/records/category/:category
// @access  Private
export const getRecordsByCategory = async (req, res, next) => {
  try {
    const { category } = req.params;

    const records = await FinancialRecord.find({
      userId: req.user._id,
      category
    }).sort('-date');

    res.status(200).json({
      success: true,
      data: {
        category,
        count: records.length,
        records
      }
    });
  } catch (error) {
    next(error);
  }
};
