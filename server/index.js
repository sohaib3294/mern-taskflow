import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
dotenv.config();
const app = express();
app.use(cors()); app.use(express.json());
mongoose.connect(process.env.MONGO_URI).then(() => console.log('MongoDB connected'));

const User = mongoose.model('User', new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 }
}));
const Task = mongoose.model('Task', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  priority: { type: String, enum: ['low','medium','high'], default: 'medium' },
  status: { type: String, enum: ['todo','doing','done'], default: 'todo' }
}, { timestamps: true }));

const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  try { req.userId = jwt.verify(token, process.env.JWT_SECRET).id; next(); }
  catch { res.status(401).json({ message: 'Invalid token' }); }
};
const sign = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6)
    return res.status(400).json({ message: 'Name, email and 6+ char password required' });
  if (await User.findOne({ email })) return res.status(409).json({ message: 'Email already registered' });
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: sign(user._id), name: user.name });
});
app.post('/api/auth/login', async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user || !(await bcrypt.compare(req.body.password || '', user.password)))
    return res.status(401).json({ message: 'Invalid email or password' });
  res.json({ token: sign(user._id), name: user.name });
});
app.get('/api/tasks', auth, async (req, res) =>
  res.json(await Task.find({ user: req.userId }).sort('-createdAt')));
app.post('/api/tasks', auth, async (req, res) => {
  if (!req.body.title?.trim()) return res.status(400).json({ message: 'Title required' });
  res.status(201).json(await Task.create({ ...req.body, user: req.userId }));
});
app.put('/api/tasks/:id', auth, async (req, res) => {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.userId }, req.body, { new: true, runValidators: true });
  task ? res.json(task) : res.status(404).json({ message: 'Task not found' });
});
app.delete('/api/tasks/:id', auth, async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
  task ? res.json({ message: 'Deleted' }) : res.status(404).json({ message: 'Task not found' });
});
app.listen(process.env.PORT || 5000, () => console.log('API on', process.env.PORT || 5000));
