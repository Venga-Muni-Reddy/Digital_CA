const Document = require("../models/Document");
const User = require("../models/User");

/**
 * Create a document
 */
exports.createDocument = async (req, res) => {
  try {
    const { filename, type, clientId: bodyClientId } = req.body;
    let clientId, caId;

    if (req.user.role === "Client") {
      clientId = req.user.id;

      // Fetch the CA assigned to this client
      const client = await User.findById(req.user.id).select("caId");
      if (!client || !client.caId) {
        return res.status(400).json({ message: "Client is not assigned to any CA" });
      }
      caId = client.caId;
    } else if (req.user.role === "CA") {
      clientId = bodyClientId;
      caId = req.user.id;

      if (!clientId) {
        return res.status(400).json({ message: "Client ID is required for CA uploads" });
      }

      // Verify that this client belongs to this CA
      const client = await User.findOne({ _id: clientId, caId: caId });
      if (!client) {
        return res.status(403).json({ message: "This client does not belong to you" });
      }
    }

    const document = await Document.create({
      clientId,
      caId,
      filename,
      type,
      sentBy: req.user.role // "Client" or "CA"
    });

    res.status(201).json({ message: "Document uploaded successfully", document });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Get documents
 */
exports.getDocuments = async (req, res) => {
  try {
    let filter = {};

    // ---------------- Client fetching ----------------
    if (req.user.role === "Client") {
      if (req.query.sentBy === "Client") {
        // Only documents uploaded by client
        filter = { clientId: req.user.id, sentBy: "Client" };
      } else if (req.query.sentBy === "CA") {
        // Only documents uploaded by CA to this client
        filter = { clientId: req.user.id, sentBy: "CA" };
      } else {
        // All documents between client and their CA
        filter = { clientId: req.user.id };
      }
    }

    // ---------------- CA fetching ----------------
    else if (req.user.role === "CA") {
      if (req.params.clientId) {
        // Specific client's docs (only if that client belongs to this CA)
        const client = await User.findOne({ _id: req.params.clientId, caId: req.user.id });
        if (!client) {
          return res.status(403).json({ message: "This client does not belong to you" });
        }

        if (req.query.sentBy === "Client") {
          filter = { clientId: req.params.clientId, sentBy: "Client" };
        } else if (req.query.sentBy === "CA") {
          filter = { clientId: req.params.clientId, sentBy: "CA", caId: req.user.id };
        } else {
          filter = { clientId: req.params.clientId, caId: req.user.id };
        }
      } else {
        // All related documents for this CA
        if (req.query.sentBy === "CA") {
          // Only docs uploaded by CA across all clients
          filter = { caId: req.user.id, sentBy: "CA" };
        } else if (req.query.sentBy === "Client") {
          // Only docs uploaded by clients belonging to this CA
          const caClientData = await User.find({ caId: req.user.id });
          const clientIds = caClientData.map(c => c._id);
          filter = { clientId: { $in: clientIds }, sentBy: "Client" };
        } else {
          // All docs (both directions)
          const caClientData = await User.find({ caId: req.user.id });
          const clientIds = caClientData.map(c => c._id);
          filter = {
            $or: [
              { caId: req.user.id, sentBy: "CA" },
              { clientId: { $in: clientIds }, sentBy: "Client" }
            ]
          };
        }
      }
    }

    const documents = await Document.find(filter).sort({ uploadedAt: -1 });
    res.status(200).json({ documents });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Delete document (only sender can delete)
 */
exports.deleteDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    // Only the sender can delete their own docs
    if (document.sentBy !== req.user.role) {
      return res.status(403).json({ message: "You are not allowed to delete this document" });
    }

    if (
      (req.user.role === "Client" && document.clientId.toString() !== req.user.id) ||
      (req.user.role === "CA" && document.caId.toString() !== req.user.id)
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    await document.deleteOne();
    res.status(200).json({ message: "Document deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};
