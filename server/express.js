import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import contactRoutes from './routes/contact.routes.js';
import projectRoutes from './routes/project.routes.js';
import qualificationRoutes from './routes/qualification.routes.js';
import userRoutes from './routes/user.routes.js';
import authRoutes from './routes/auth.routes.js';

const app = express();
// Read JSON first so POST and PUT routes can use req.body.
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression());
app.use(helmet());
app.use(cors());

app.get('/', (req, res) => {
  res.json({ message: 'Welcome to My Portfolio application.' });
});
app.use('/api/contacts', contactRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/qualifications', qualificationRoutes);
app.use('/api/users', userRoutes);
app.use('/auth', authRoutes);

// Give a simple message if someone requests a route that does not exist.
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
// Keep request bodies and parser details out of error responses.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid request body' });
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Request body is too large' });
  res.status(500).json({ error: 'Could not process the request' });
});

export default app;
