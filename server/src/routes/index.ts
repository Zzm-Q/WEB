import { Router } from 'express';
import authR from './auth.routes.js';
import plantR from './plant.routes.js';
import careR from './care.routes.js';
import uploadR from './upload.routes.js';
import encyclopediaR from './encyclopedia.routes.js';
import growthR from './growth.routes.js';
import statsR from './stats.routes.js';
import forumR from './forum.routes.js';
import achievementR from './achievement.routes.js';
import checkinR from './checkin.routes.js';
import deviceR from './device.routes.js';

export default Router()
  .use('/auth', authR)
  .use('/plants', plantR)
  .use('/care', careR)
  .use('/care/checkin', checkinR)
  .use('/upload', uploadR)
  .use('/encyclopedia', encyclopediaR)
  .use('/growth', growthR)
  .use('/stats', statsR)
  .use('/forum', forumR)
  .use('/achievements', achievementR)
  .use('/devices', deviceR);
