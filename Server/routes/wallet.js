const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

// GET /api/wallet/balance — Check wallet balance
router.get('/balance', auth, async (req, res) => {
    try {
        // TODO: Find user by req.user._id
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        // TODO: Return { balance: user.walletBalance }
        res.json({ balance: user.walletBalance });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/wallet/add — Add coins to wallet
router.post('/add', auth, async (req, res) => {
    try {
        const { amount } = req.body;

        // TODO: Validate amount (must be > 0)
        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Invalid amount' });
        }
        // TODO: Find user by req.user._id
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        // TODO: user.walletBalance += amount
        user.walletBalance += amount;
        // TODO: Save user
        await user.save();

        await Transaction.create({
            user: req.user._id,
            amount: amount,
            type: 'add',
            description: 'Added coins to wallet',
            status: 'success'
        });

        // TODO: Return { message, newBalance: user.walletBalance }
        res.json({ message: 'Coins added successfully', newBalance: user.walletBalance });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/wallet/withdraw — Withdraw coins (winnings)
router.post('/withdraw', auth, async (req, res) => {
    try {
        const { amount } = req.body;

        // TODO: Validate amount > 0
        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Invalid amount' });
        }
        // TODO: Find user
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        // TODO: Check user.walletBalance >= amount
        if (user.walletBalance < amount) {
            return res.status(400).json({ message: 'Insufficient balance' });
        }
        // TODO: user.walletBalance -= amount
        user.walletBalance -= amount;
        // TODO: Save user
        await user.save();

        await Transaction.create({
            user: req.user._id,
            amount: amount,
            type: 'withdraw',
            description: 'Withdrawn coins from wallet',
            status: 'success'
        });

        // TODO: Return { message, newBalance }
        res.json({ message: 'Coins withdrawn successfully', newBalance: user.walletBalance });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/wallet/history — Get transaction history
router.get('/history', auth, async (req, res) => {
    try {
        const transactions = await Transaction.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(transactions);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
