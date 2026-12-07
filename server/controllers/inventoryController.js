import { memoryStore, saveDoc, updateDoc, deleteDoc } from '../config/db.js';

export const getAllInventory = async (req, res) => {
  try {
    res.json({ success: true, data: memoryStore.inventory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createInventoryItem = async (req, res) => {
  try {
    const newItem = {
      id: req.body.id || `INV-ITM-${Math.floor(10 + Math.random() * 90)}`,
      name: req.body.name || 'Inventory Item',
      category: req.body.category || 'Supplements',
      stock: Number(req.body.stock) || 0,
      buyPrice: Number(req.body.buyPrice) || 0,
      sellPrice: Number(req.body.sellPrice || req.body.price) || 0,
      reorderLevel: Number(req.body.reorderLevel) || 5,
      sku: req.body.sku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      brand: req.body.brand || 'Gym360 Essentials'
    };
    memoryStore.inventory.unshift(newItem);
    await saveDoc('inventory', newItem);
    res.status(201).json({ success: true, data: newItem });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateInventoryItem = async (req, res) => {
  try {
    const { id } = req.params;
    const index = memoryStore.inventory.findIndex(i => i.id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Item not found' });
    memoryStore.inventory[index] = { ...memoryStore.inventory[index], ...req.body, id };
    await updateDoc('inventory', id, memoryStore.inventory[index]);
    res.json({ success: true, data: memoryStore.inventory[index] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteInventoryItem = async (req, res) => {
  try {
    const { id } = req.params;
    memoryStore.inventory = memoryStore.inventory.filter(i => i.id !== id);
    await deleteDoc('inventory', id);
    res.json({ success: true, message: 'Item removed from inventory' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
