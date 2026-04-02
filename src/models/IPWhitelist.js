import mongoose from 'mongoose';
import ipaddr from 'ipaddr.js';

const ipWhitelistSchema = new mongoose.Schema({
  ipAddress: {
    type: String,
    required: [true, 'IP address is required'],
    unique: true,
    trim: true,
    match: [/^(?:\d{1,3}\.){3}\d{1,3}(?:\/\d{1,2})?$|^[a-fA-F0-9:]+(?:\/\d{1,3})?$/, 'Please enter a valid IP address or CIDR notation']
  },
  comment: {
    type: String,
    trim: true,
    maxlength: [200, 'Comment cannot exceed 200 characters']
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Validate IP address format
ipWhitelistSchema.path('ipAddress').validate(function(value) {
  try {
    // Remove CIDR notation for validation
    const ip = value.split('/')[0];
    return ipaddr.isValid(ip);
  } catch (e) {
    return false;
  }
}, 'Invalid IP address format');

// Static method to check if an IP is in the whitelist
ipWhitelistSchema.statics.isIPAllowed = async function(ip) {
  try {
    const whitelist = await this.find({ status: 'active' });
    
    for (const entry of whitelist) {
      const [ipRange, cidrBits] = entry.ipAddress.split('/');
      
      try {
        const addr = ipaddr.parse(ip);
        const rangeAddr = ipaddr.parse(ipRange);
        
        // If same IP version
        if (addr.kind() === rangeAddr.kind()) {
          if (cidrBits) {
            // CIDR notation - check if IP is in range
            const range = rangeAddr.subnetFromPrefixLength(parseInt(cidrBits));
            if (addr.match(range)) {
              return true;
            }
          } else {
            // Exact IP match
            if (addr.toString() === rangeAddr.toString()) {
              return true;
            }
          }
        }
      } catch (e) {
        continue;
      }
    }
    
    return false;
  } catch (error) {
    console.error('IP whitelist check error:', error);
    return false;
  }
};

// Static method to get all active IPs
ipWhitelistSchema.statics.getActiveIPs = async function() {
  return await this.find({ status: 'active' }).sort({ createdAt: -1 });
};

const IPWhitelist = mongoose.model('IPWhitelist', ipWhitelistSchema);

export default IPWhitelist;
