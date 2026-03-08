import Contact from "../models/contactModel.js";

// @desc    Get all contacts for logged in user
// @route   GET /api/contacts
// @access  Private
const getContacts = async (req, res) => {
  try {
    const contacts = await Contact.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single contact
// @route   GET /api/contacts/:id
// @access  Private
const getContact = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      res.status(404);
      return res.json({ message: "Contact not found" });
    }

    // Make sure the logged in user owns the contact
    if (contact.userId.toString() !== req.user._id.toString()) {
      res.status(401);
      return res.json({ message: "Not authorized" });
    }

    res.json(contact);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new contact
// @route   POST /api/contacts
// @access  Private
const createContact = async (req, res) => {
  try {
    const { name, email, phone, notes, tags } = req.body;

    if (!name) {
      res.status(400);
      return res.json({ message: "Please add a contact name" });
    }

    const contact = await Contact.create({
      userId: req.user._id,
      name,
      email,
      phone,
      notes,
      tags: tags || [],
    });

    res.status(201).json(contact);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update contact
// @route   PUT /api/contacts/:id
// @access  Private
const updateContact = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      res.status(404);
      return res.json({ message: "Contact not found" });
    }

    // Make sure the logged in user owns the contact
    if (contact.userId.toString() !== req.user._id.toString()) {
      res.status(401);
      return res.json({ message: "Not authorized" });
    }

    const updatedContact = await Contact.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedContact);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete contact
// @route   DELETE /api/contacts/:id
// @access  Private
const deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      res.status(404);
      return res.json({ message: "Contact not found" });
    }

    // Make sure the logged in user owns the contact
    if (contact.userId.toString() !== req.user._id.toString()) {
      res.status(401);
      return res.json({ message: "Not authorized" });
    }

    await Contact.findByIdAndDelete(req.params.id);

    res.json({ message: "Contact removed", id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Search contacts by name, email, or tags
// @route   GET /api/contacts/search?q=keyword
// @access  Private
const searchContacts = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      res.status(400);
      return res.json({ message: "Please provide a search query" });
    }

    const regex = new RegExp(q, "i");

    const contacts = await Contact.find({
      userId: req.user._id,
      $or: [{ name: regex }, { email: regex }, { tags: regex }],
    }).sort({ createdAt: -1 });

    res.json(contacts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export {
  getContacts,
  getContact,
  createContact,
  updateContact,
  deleteContact,
  searchContacts,
};
