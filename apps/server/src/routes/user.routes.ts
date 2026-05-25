import { Router, Response } from 'express';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';

const router = Router();

// Get current user profile
router.get('/me', async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user?._id).select('-password');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error: any) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
});

// Update current user profile
router.put('/me', async (req: AuthRequest, res: Response) => {
  try {
    const { name, preferences } = req.body;
    
    const updateData: any = {};
    if (name) updateData.name = name;
    if (preferences) updateData.preferences = preferences;

    const user = await User.findByIdAndUpdate(
      req.user?._id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error: any) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Update only preferences
router.put('/me/preferences', async (req: AuthRequest, res: Response) => {
  try {
    const { dietary, allergies, healthGoals, favoriteCuisines } = req.body;
    
    const preferences: any = {};
    if (dietary !== undefined) preferences['preferences.dietary'] = dietary;
    if (allergies !== undefined) preferences['preferences.allergies'] = allergies;
    if (healthGoals !== undefined) preferences['preferences.healthGoals'] = healthGoals;
    if (favoriteCuisines !== undefined) preferences['preferences.favoriteCuisines'] = favoriteCuisines;

    const user = await User.findByIdAndUpdate(
      req.user?._id,
      { $set: preferences },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error: any) {
    console.error('Update preferences error:', error);
    res.status(500).json({ error: 'Failed to update preferences' });
  }
});

// Upgrade to premium (placeholder - requires payment integration)
router.post('/me/upgrade', async (req: AuthRequest, res: Response) => {
  try {
    // In a real app, this would verify payment through Stripe/etc.
    const user = await User.findByIdAndUpdate(
      req.user?._id,
      { isPremium: true },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'Upgraded to premium', user });
  } catch (error: any) {
    console.error('Upgrade error:', error);
    res.status(500).json({ error: 'Failed to upgrade' });
  }
});

// Delete account
router.delete('/me', async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findByIdAndDelete(req.user?._id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'Account deleted successfully' });
  } catch (error: any) {
    console.error('Delete account error:', error);
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

export default router;
