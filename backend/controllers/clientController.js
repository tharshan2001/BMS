import Client from '../models/Client.js';

export const registerClient = async (req, res) => {
    try {
        const { name, phone, email, dob } = req.body;

        const existingClient = await Client.findOne({ phone });
        if (existingClient) {
            return res.status(400).json({ message: 'Phone number already registered' });
        }

        const client = await Client.create({
            name,
            phone,
            email,
            dob
        });

        res.status(201).json(client);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getClients = async (req, res) => {
    try {
        const { search } = req.query;
        const query = {};

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } }
            ];
        }

        const clients = await Client.find(query).sort({ createdAt: -1 });
        res.json(clients);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getClientById = async (req, res) => {
    try {
        const client = await Client.findById(req.params.id);
        if (!client) {
            return res.status(404).json({ message: 'Client not found' });
        }
        res.json(client);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getClientByPhone = async (req, res) => {
    try {
        const client = await Client.findOne({ phone: req.params.phone });
        if (!client) {
            return res.status(404).json({ message: 'Client not found' });
        }
        res.json(client);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateClient = async (req, res) => {
    try {
        const { name, phone, email, dob } = req.body;

        const client = await Client.findByIdAndUpdate(
            req.params.id,
            { name, phone, email, dob },
            { new: true, runValidators: true }
        );

        if (!client) {
            return res.status(404).json({ message: 'Client not found' });
        }

        res.json(client);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
