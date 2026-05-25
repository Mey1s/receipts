import { Router, Response } from 'express';
import InventoryItem from '../models/InventoryItem';
import { AuthRequest } from '../middleware/auth';

const router = Router();

// Helper function to process items with expiry flags
const processItemWithExpiry = (item: any) => {
  const now = new Date();
  const threeDaysFromNow = new Date();
  threeDaysFromNow.setDate(now.getDate() + 3);
  
  const isExpired = item.expiryDate && item.expiryDate < now;
  const isExpiringSoon = item.expiryDate && item.expiryDate <= threeDaysFromNow && item.expiryDate >= now;
  
  return {
    ...item.toObject(),
    isExpired,
    isExpiringSoon,
    status: isExpired ? 'EXPIRED' : isExpiringSoon ? 'URGENT' : 'OK'
  };
};

// Add item to inventory
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const { name, quantity, expiryDate, category, barcode } = req.body;
    
    if (!name || !quantity) {
      return res.status(400).json({ error: 'Name and quantity are required' });
    }

    const item = new InventoryItem({
      userId: req.user?._id,
      name,
      quantity,
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      category: category || 'Other',
      barcode,
    });
    
    await item.save();
    res.status(201).json(processItemWithExpiry(item));
  } catch (error: any) {
    console.error('Create inventory item error:', error);
    res.status(500).json({ error: 'Failed to create inventory item' });
  }
});

// Get user inventory with sustainability flags
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { category, sortBy, expiringSoon } = req.query;
    
    const query: any = { userId: req.user?._id };
    
    // Filter by category if provided
    if (category && category !== 'All') {
      query.category = category;
    }

    let items = await InventoryItem.find(query);
    
    // Process items with expiry information
    let processedItems = items.map(processItemWithExpiry);
    
    // Filter for expiring soon only
    if (expiringSoon === 'true') {
      processedItems = processedItems.filter(item => item.isExpiringSoon || item.isExpired);
    }
    
    // Sort items
    if (sortBy === 'expiry') {
      processedItems.sort((a, b) => {
        if (!a.expiryDate) return 1;
        if (!b.expiryDate) return -1;
        return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
      });
    } else if (sortBy === 'name') {
      processedItems.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'category') {
      processedItems.sort((a, b) => a.category.localeCompare(b.category));
    }

    res.json(processedItems);
  } catch (error: any) {
    console.error('Get inventory error:', error);
    res.status(500).json({ error: 'Failed to get inventory' });
  }
});

// Get single inventory item
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const item = await InventoryItem.findOne({
      _id: req.params.id,
      userId: req.user?._id
    });

    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json(processItemWithExpiry(item));
  } catch (error: any) {
    console.error('Get inventory item error:', error);
    res.status(500).json({ error: 'Failed to get inventory item' });
  }
});

// Update inventory item
router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { name, quantity, expiryDate, category, barcode } = req.body;
    
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (quantity !== undefined) updateData.quantity = quantity;
    if (expiryDate !== undefined) updateData.expiryDate = expiryDate ? new Date(expiryDate) : null;
    if (category !== undefined) updateData.category = category;
    if (barcode !== undefined) updateData.barcode = barcode;

    const item = await InventoryItem.findOneAndUpdate(
      { _id: req.params.id, userId: req.user?._id },
      updateData,
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json(processItemWithExpiry(item));
  } catch (error: any) {
    console.error('Update inventory item error:', error);
    res.status(500).json({ error: 'Failed to update inventory item' });
  }
});

// Delete inventory item
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const item = await InventoryItem.findOneAndDelete({
      _id: req.params.id,
      userId: req.user?._id
    });

    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json({ message: 'Item deleted successfully', _id: item._id });
  } catch (error: any) {
    console.error('Delete inventory item error:', error);
    res.status(500).json({ error: 'Failed to delete inventory item' });
  }
});

// Bulk add items (useful for scanning multiple items)
router.post('/bulk', async (req: AuthRequest, res: Response) => {
  try {
    const { items } = req.body;
    
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Items array is required' });
    }

    const inventoryItems = items.map(item => ({
      userId: req.user?._id,
      name: item.name,
      quantity: item.quantity || '1',
      expiryDate: item.expiryDate ? new Date(item.expiryDate) : undefined,
      category: item.category || 'Other',
      barcode: item.barcode,
    }));

    const savedItems = await InventoryItem.insertMany(inventoryItems);
    res.status(201).json(savedItems.map(processItemWithExpiry));
  } catch (error: any) {
    console.error('Bulk create inventory error:', error);
    res.status(500).json({ error: 'Failed to create inventory items' });
  }
});

// Get inventory categories summary
router.get('/summary/categories', async (req: AuthRequest, res: Response) => {
  try {
    const summary = await InventoryItem.aggregate([
      { $match: { userId: req.user?._id } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json(summary.map(s => ({ category: s._id, count: s.count })));
  } catch (error: any) {
    console.error('Get categories summary error:', error);
    res.status(500).json({ error: 'Failed to get categories summary' });
  }
});

export default router;
