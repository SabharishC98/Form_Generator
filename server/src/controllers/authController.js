import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import {User} from '../models/User.js'
import {isDbReady} from '../config/db.js'

const signToken = (userId) =>
  jwt.sign({userId}, process.env.JWT_SECRET || 'dev-secret-change-me', {
    expiresIn: '7d'
  })

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt
})

export const signup = async (req, res) => {
  try {
    if (!isDbReady()) {
      return res.status(503).json({message: 'Database not connected. Please check your MONGODB_URI in server/.env and restart the server.'})
    }
    const {name, email, password} = req.body
    if (!name || !email || !password) {
      return res.status(400).json({message: 'Name, email and password are required.'})
    }
    if (password.length < 6) {
      return res.status(400).json({message: 'Password must be at least 6 characters.'})
    }
    const existing = await User.findOne({email: email.toLowerCase().trim()})
    if (existing) {
      return res.status(409).json({message: 'An account with this email already exists.'})
    }
    const hash = await bcrypt.hash(password, 10)
    const user = await User.create({name: name.trim(), email: email.toLowerCase().trim(), password: hash})
    const token = signToken(user._id)
    res.status(201).json({token, user: sanitizeUser(user)})
  } catch (err) {
    console.error('[auth] signup error:', err.message)
    res.status(500).json({message: 'Server error during signup.'})
  }
}

export const login = async (req, res) => {
  try {
    if (!isDbReady()) {
      return res.status(503).json({message: 'Database not connected. Please check your MONGODB_URI in server/.env and restart the server.'})
    }
    const {email, password} = req.body
    if (!email || !password) {
      return res.status(400).json({message: 'Email and password are required.'})
    }
    const user = await User.findOne({email: email.toLowerCase().trim()})
    if (!user) {
      return res.status(401).json({message: 'Invalid email or password.'})
    }
    const match = await bcrypt.compare(password, user.password)
    if (!match) {
      return res.status(401).json({message: 'Invalid email or password.'})
    }
    const token = signToken(user._id)
    res.json({token, user: sanitizeUser(user)})
  } catch (err) {
    console.error('[auth] login error:', err.message)
    res.status(500).json({message: 'Server error during login.'})
  }
}

export const getCurrentUser = async (req, res) => {
  try {
    res.json({user: sanitizeUser(req.user)})
  } catch (err) {
    console.error('[auth] getCurrentUser error:', err.message)
    res.status(500).json({message: 'Server error.'})
  }
}
