import IPWhitelist from '../models/IPWhitelist.js';
import { validationResult } from 'express-validator';

// @desc    Get all whitelisted IPs
// @route   GET /api/ip-whitelist
// @access  Private/Admin
export const getWhitelistedIPs = async (req, res) => {
  try {
    const ips = await IPWhitelist.getActiveIPs();
    
    res.status(200).json({
      success: true,
      count: ips.length,
      data: ips
    });
  } catch (error) {
    console.error('Get IPs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching whitelisted IPs'
    });
  }
};

// @desc    Add IP to whitelist
// @route   POST /api/ip-whitelist
// @access  Private/Admin
export const addIPToWhitelist = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { ipAddress, comment } = req.body;

    // Check if IP already exists
    const existingIP = await IPWhitelist.findOne({ ipAddress });
    if (existingIP) {
      return res.status(400).json({
        success: false,
        message: 'This IP address is already in the whitelist'
      });
    }

    // Create new IP whitelist entry
    const ipEntry = await IPWhitelist.create({
      ipAddress,
      comment,
      createdBy: req.user?._id
    });

    res.status(201).json({
      success: true,
      message: 'IP address added to whitelist successfully',
      data: ipEntry
    });
  } catch (error) {
    console.error('Add IP error:', error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'IP address already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error adding IP to whitelist'
    });
  }
};

// @desc    Update IP whitelist entry
// @route   PUT /api/ip-whitelist/:id
// @access  Private/Admin
export const updateIPWhitelist = async (req, res) => {
  try {
    const { ipAddress, comment, status } = req.body;

    const ipEntry = await IPWhitelist.findById(req.params.id);

    if (!ipEntry) {
      return res.status(404).json({
        success: false,
        message: 'IP whitelist entry not found'
      });
    }

    // Update fields
    if (ipAddress) ipEntry.ipAddress = ipAddress;
    if (comment !== undefined) ipEntry.comment = comment;
    if (status) ipEntry.status = status;

    await ipEntry.save();

    res.status(200).json({
      success: true,
      message: 'IP whitelist entry updated successfully',
      data: ipEntry
    });
  } catch (error) {
    console.error('Update IP error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating IP whitelist entry'
    });
  }
};

// @desc    Delete IP from whitelist
// @route   DELETE /api/ip-whitelist/:id
// @access  Private/Admin
export const deleteIPFromWhitelist = async (req, res) => {
  try {
    const ipEntry = await IPWhitelist.findById(req.params.id);

    if (!ipEntry) {
      return res.status(404).json({
        success: false,
        message: 'IP whitelist entry not found'
      });
    }

    await ipEntry.deleteOne();

    res.status(200).json({
      success: true,
      message: 'IP address removed from whitelist',
      data: {}
    });
  } catch (error) {
    console.error('Delete IP error:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing IP from whitelist'
    });
  }
};

// @desc    Deactivate IP (soft delete)
// @route   PATCH /api/ip-whitelist/:id/deactivate
// @access  Private/Admin
export const deactivateIP = async (req, res) => {
  try {
    const ipEntry = await IPWhitelist.findById(req.params.id);

    if (!ipEntry) {
      return res.status(404).json({
        success: false,
        message: 'IP whitelist entry not found'
      });
    }

    ipEntry.status = 'inactive';
    await ipEntry.save();

    res.status(200).json({
      success: true,
      message: 'IP address deactivated',
      data: ipEntry
    });
  } catch (error) {
    console.error('Deactivate IP error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deactivating IP address'
    });
  }
};

// @desc    Activate IP
// @route   PATCH /api/ip-whitelist/:id/activate
// @access  Private/Admin
export const activateIP = async (req, res) => {
  try {
    const ipEntry = await IPWhitelist.findById(req.params.id);

    if (!ipEntry) {
      return res.status(404).json({
        success: false,
        message: 'IP whitelist entry not found'
      });
    }

    ipEntry.status = 'active';
    await ipEntry.save();

    res.status(200).json({
      success: true,
      message: 'IP address activated',
      data: ipEntry
    });
  } catch (error) {
    console.error('Activate IP error:', error);
    res.status(500).json({
      success: false,
      message: 'Error activating IP address'
    });
  }
};

// @desc    Check if current IP is whitelisted
// @route   GET /api/ip-whitelist/check
// @access  Private
export const checkCurrentIP = async (req, res) => {
  try {
    const clientIP = req.clientIP;
    const isAllowed = await IPWhitelist.isIPAllowed(clientIP);

    res.status(200).json({
      success: true,
      data: {
        yourIP: clientIP,
        isWhitelisted: isAllowed
      }
    });
  } catch (error) {
    console.error('Check IP error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking IP status'
    });
  }
};
