const Contact = require('../models/Contact');
const emailService = require('../services/emailService');
const { validationResult } = require('express-validator');

const contactController = {
  /**
   * Submit contact form
   */
submitContact: async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { name, email, company, subject, message } = req.body;
    
    // Get client information
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('User-Agent');

    // Create contact record
    const contact = new Contact({
      name,
      email,
      company,
      subject,
      message,
      ipAddress,
      userAgent
    });

    await contact.save();

    // Try to send emails, but don't fail if they don't work
    try {
      await emailService.sendAdminNotification(contact);
      console.log('✅ Admin notification sent');
    } catch (emailError) {
      console.log('⚠️ Admin email failed, but contact was saved:', emailError.message);
    }

    try {
      await emailService.sendAutoReply(contact);
      console.log('✅ Auto-reply sent');
    } catch (emailError) {
      console.log('⚠️ Auto-reply email failed, but contact was saved:', emailError.message);
    }

    res.status(201).json({
      success: true,
      message: 'Message sent successfully! We will get back to you soon.',
      data: {
        id: contact._id,
        name: contact.name,
        email: contact.email,
        subject: contact.subject
      }
    });

  } catch (error) {
    console.error('Contact submission error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send message',
      message: 'Please try again later or contact us directly at contact@aeon-velocity.com'
    });
  }
},

  /**
   * Get all contacts (for admin panel)
   */
  getContacts: async (req, res) => {
    try {
      const { page = 1, limit = 10, status } = req.query;
      
      const query = {};
      if (status) query.status = status;

      const contacts = await Contact.find(query)
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .select('-__v -userAgent');

      const total = await Contact.countDocuments(query);

      res.status(200).json({
        success: true,
        data: contacts,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      });
    } catch (error) {
      console.error('Get contacts error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch contacts'
      });
    }
  },

  /**
   * Get contact by ID
   */
  getContactById: async (req, res) => {
    try {
      const contact = await Contact.findById(req.params.id);
      
      if (!contact) {
        return res.status(404).json({
          success: false,
          error: 'Contact not found'
        });
      }

      res.status(200).json({
        success: true,
        data: contact
      });
    } catch (error) {
      console.error('Get contact error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch contact'
      });
    }
  },

  /**
   * Update contact status
   */
  updateContactStatus: async (req, res) => {
    try {
      const { status } = req.body;
      
      const contact = await Contact.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true, runValidators: true }
      );

      if (!contact) {
        return res.status(404).json({
          success: false,
          error: 'Contact not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Contact status updated successfully',
        data: contact
      });
    } catch (error) {
      console.error('Update contact error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update contact'
      });
    }
  },

  /**
   * Get contact statistics
   */
  getContactStats: async (req, res) => {
    try {
      const total = await Contact.countDocuments();
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const todayCount = await Contact.countDocuments({
        createdAt: { $gte: today }
      });

      const statusCounts = await Contact.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);

      res.status(200).json({
        success: true,
        data: {
          total,
          today: todayCount,
          statusCounts
        }
      });
    } catch (error) {
      console.error('Get stats error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch statistics'
      });
    }
  },

  /**
   * Get available subjects for contact form
   */
  getSubjects: (req, res) => {
    const lang = req.query.lang || 'en';
    
    const subjects = {
      en: [
        { value: '', label: 'Select a subject' },
        { value: 'partnership', label: 'Partnership' },
        { value: 'sponsorship', label: 'Sponsorship' },
        { value: 'technical', label: 'Technical Support' },
        { value: 'media', label: 'Media Relations' },
        { value: 'career', label: 'Career Opportunity' },
        { value: 'other', label: 'Other' }
      ],
      fr: [
        { value: '', label: 'Sélectionnez un sujet' },
        { value: 'partnership', label: 'Partenariat' },
        { value: 'sponsorship', label: 'Sponsoring' },
        { value: 'technical', label: 'Support Technique' },
        { value: 'media', label: 'Relations Médias' },
        { value: 'career', label: 'Opportunité de Carrière' },
        { value: 'other', label: 'Autre' }
      ]
    };

    res.status(200).json({
      success: true,
      data: subjects[lang] || subjects.en
    });
  }
};

module.exports = contactController;