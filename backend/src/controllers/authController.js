import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/db.js';
import { JWT_SECRET } from '../middleware/auth.js';

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: {
        studentProfile: { include: { hostel: true } },
        wardenProfile: { include: { hostel: true } },
        maintenanceProfile: true
      }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const safeUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
      studentProfile: user.studentProfile,
      wardenProfile: user.wardenProfile,
      maintenanceProfile: user.maintenanceProfile
    };

    return res.json({
      message: 'Login successful',
      token,
      user: safeUser
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Internal server error during login.' });
  }
}

export async function quickLogin(req, res) {
  try {
    const { role, email } = req.body;
    let query = {};
    if (email) {
      query.email = email.toLowerCase().trim();
    } else if (role) {
      query.role = role.toUpperCase();
    } else {
      return res.status(400).json({ error: 'Specify role or email for quick login.' });
    }

    const user = await prisma.user.findFirst({
      where: query,
      include: {
        studentProfile: { include: { hostel: true } },
        wardenProfile: { include: { hostel: true } },
        maintenanceProfile: true
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'Demo user not found.' });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const safeUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
      studentProfile: user.studentProfile,
      wardenProfile: user.wardenProfile,
      maintenanceProfile: user.maintenanceProfile
    };

    return res.json({
      message: `Switched into ${user.name} (${user.role})`,
      token,
      user: safeUser
    });
  } catch (err) {
    console.error('Quick login error:', err);
    return res.status(500).json({ error: 'Failed to switch demo account.' });
  }
}

export async function register(req, res) {
  try {
    const { email, password, name, phone, rollNo, hostelId, building, floor, roomNo, department, year } = req.body;

    if (!email || !password || !name || !rollNo || !hostelId || !roomNo) {
      return res.status(400).json({ error: 'Required fields are missing.' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'A user with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase().trim(),
        passwordHash,
        name,
        role: 'STUDENT',
        phone,
        studentProfile: {
          create: {
            rollNo,
            hostelId,
            building: building || 'Block A',
            floor: parseInt(floor) || 1,
            roomNo,
            department: department || 'Computer Science',
            year: parseInt(year) || 2
          }
        }
      },
      include: {
        studentProfile: { include: { hostel: true } }
      }
    });

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      message: 'Student registered successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
        studentProfile: user.studentProfile
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ error: 'Registration failed. Please check inputs.' });
  }
}

export async function getMe(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        studentProfile: { include: { hostel: true } },
        wardenProfile: { include: { hostel: true } },
        maintenanceProfile: true
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const safeUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
      studentProfile: user.studentProfile,
      wardenProfile: user.wardenProfile,
      maintenanceProfile: user.maintenanceProfile
    };

    return res.json({ user: safeUser });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch user profile' });
  }
}

export async function getDemoAccounts(req, res) {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        avatar: true,
        studentProfile: {
          select: {
            rollNo: true,
            roomNo: true,
            building: true,
            hostel: { select: { name: true } }
          }
        },
        wardenProfile: {
          select: {
            designation: true,
            officeLocation: true,
            hostel: { select: { name: true } }
          }
        },
        maintenanceProfile: {
          select: {
            specialization: true,
            staffCode: true,
            rating: true
          }
        }
      }
    });

    return res.json({ demoAccounts: users });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch demo accounts' });
  }
}
