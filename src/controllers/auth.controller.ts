import { Request, Response } from 'express';
import { supabase } from '../config/supabase';
import logger from '../config/logger';

export const signup = async (req: Request, res: Response) => {
  const { email, password, fullName } = req.body;

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(201).json({
      message: 'Signup successful. Please check your email for verification.',
      user: {
        id: data.user?.id,
        email: data.user?.email,
      },
    });
  } catch (error: any) {
    logger.error(`Signup Controller Error: ${error.message}`);
    res.status(500).json({ error: 'Internal server error during signup' });
  }
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return res.status(401).json({ error: error.message });
    }

    res.status(200).json({
      message: 'Login successful',
      session: data.session,
      user: data.user,
    });
  } catch (error: any) {
    logger.error(`Login Controller Error: ${error.message}`);
    res.status(500).json({ error: 'Internal server error during login' });
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body;

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(200).json({ message: 'Password reset email sent' });
  } catch (error: any) {
    logger.error(`Forgot Password Controller Error: ${error.message}`);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updatePassword = async (req: Request, res: Response) => {
  const { password } = req.body;

  try {
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(200).json({ message: 'Password updated successfully' });
  } catch (error: any) {
    logger.error(`Update Password Controller Error: ${error.message}`);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMe = async (req: any, res: Response) => {
  res.status(200).json({ user: req.user });
};
