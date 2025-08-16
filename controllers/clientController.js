const User = require("../models/User")

exports.getClients = async (req,res) =>{
    try{
        const userId = req.user.id
        const clients = await User.find({caId:userId})
        res.status(200).json({
            message:"All clients fetched successfully",
            clients:clients
        })
    }
    catch(error){
        res.status(500).json({ message: "Internal server error" });
    }
}

exports.getClient = async (req, res) => {
    try {
        const { id } = req.params;
        const client = await User.findById(id);
        if (!client) {
            return res.status(404).json({ message: "Client not found" });
        }
        if (client.caId.toString() !== req.user.id) {
            return res.status(403).json({ message: "You are not allowed to access this client" });
        }
        res.status(200).json({
            message: "Client details fetched successfully",
            clientDetails: client
        });
    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
};




