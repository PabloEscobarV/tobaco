const { HookahBar } = require('../models');

exports.getAllBars = async (req, res) => {
  try {
    const bars = await HookahBar.findAll();
    res.json(bars);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createBar = async (req, res) => {
  try {
    const { name, address } = req.body;
    const bar = await HookahBar.create({ name, address, flavors: [] });
    res.status(201).json(bar);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getFlavors = async (req, res) => {
  try {
    const bar = await HookahBar.findByPk(req.params.id);
    if (!bar) return res.status(404).json({ message: 'Bar not found' });
    res.json(bar.flavors || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.addFlavor = async (req, res) => {
  try {
    const { name, brand } = req.body;
    const bar = await HookahBar.findByPk(req.params.id);
    if (!bar) return res.status(404).json({ message: 'Bar not found' });
    
    const flavors = bar.flavors || [];
    flavors.push({ name, brand, inStock: true });
    bar.flavors = flavors;
    await bar.save();
    
    res.status(201).json(bar.flavors);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
