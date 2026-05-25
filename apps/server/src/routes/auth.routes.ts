import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'your_fallback_secret';
const JWT_EXPIRES_IN = '7d';

// Register new user
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password, name, preferences } = req.body;

    // Validate required fields
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = new User({
      email: email.toLowerCase(),
      password: hashedPassword,
      name,
      preferences: preferences || {
        dietary: [],
        allergies: [],
        healthGoals: [],
        favoriteCuisines: [],
      },
    });

    await user.save();

    // Generate token
    const token = jwt.sign(
      { _id: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // Return user without password
    const userResponse = {
      _id: user._id,
      email: user.email,
      name: user.name,
      preferences: user.preferences,
      isPremium: user.isPremium,
    };

    res.status(201).json({ user: userResponse, token });
  } catch (error: any) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Failed to register user' });
  }
});

// Login user
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check password
    if (!user.password) {
      return res.status(401).json({ error: 'Please login with your social account' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate token
    const token = jwt.sign(
      { _id: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // Return user without password
    const userResponse = {
      _id: user._id,
      email: user.email,
      name: user.name,
      preferences: user.preferences,
      isPremium: user.isPremium,
    };

    res.json({ user: userResponse, token });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Failed to login' });
  }
});

// Google OAuth (placeholder - requires OAuth setup)
router.post('/google', async (req: Request, res: Response) => {
  try {
    const { idToken, name, email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Find or create user
    let user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      user = new User({
        email: email.toLowerCase(),
        name: name || email.split('@')[0],
        preferences: {
          dietary: [],
          allergies: [],
          healthGoals: [],
          favoriteCuisines: [],
        },
      });
      await user.save();
    }

    // Generate token
    const token = jwt.sign(
      { _id: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    const userResponse = {
      _id: user._id,
      email: user.email,
      name: user.name,
      preferences: user.preferences,
      isPremium: user.isPremium,
    };

    res.json({ user: userResponse, token });
  } catch (error: any) {
    console.error('Google auth error:', error);
    res.status(500).json({ error: 'Failed to authenticate with Google' });
  }
});

// Apple OAuth (placeholder - requires OAuth setup)
router.post('/apple', async (req: Request, res: Response) => {
  try {
    const { identityToken, name, email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Find or create user
    let user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      user = new User({
        email: email.toLowerCase(),
        name: name || 'Apple User',
        preferences: {
          dietary: [],
          allergies: [],
          healthGoals: [],
          favoriteCuisines: [],
        },
      });
      await user.save();
    }

    // Generate token
    const token = jwt.sign(
      { _id: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    const userResponse = {
      _id: user._id,
      email: user.email,
      name: user.name,
      preferences: user.preferences,
      isPremium: user.isPremium,
    };

    res.json({ user: userResponse, token });
  } catch (error: any) {
    console.error('Apple auth error:', error);
    res.status(500).json({ error: 'Failed to authenticate with Apple' });
  }
});

// Verify token endpoint
router.get('/verify', async (req: Request, res: Response) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { _id: string; email: string };
    const user = await User.findById(decoded._id).select('-password');
    
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error: any) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

export default router;
