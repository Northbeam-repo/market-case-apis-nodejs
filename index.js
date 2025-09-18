import express from 'express';
const app = express();
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

import CheckBidingTime from './notifications/new-case-notification.js';
import router from './routers/routers.js';
import AdminRouter from './routers/admin/routers.js';
import PlaintiffRouter from './routers/plaintiff/routers.js';
import LawyerRouter from './routers/lawyer/routers.js';
import LitigationFirmRouter from './routers/lf/routers.js';
import('./models/config.js');

app.use(cors({
    origin: ['http://localhost:3000','http://localhost:3001','https://marketcase.clickysoft.app','https://staging.marketcase.com'],
    optionsSuccessStatus: 200,
    credentials: true,
}));

app.use(express.json({ limit: '150mb' }));
app.use(express.urlencoded({ limit: '150mb', extended: true }));

app.use(express.static('./public'));
app.use(express.static('images'));
app.set('view engine','ejs');

app.use('/api', router);
app.use('/api/admin', AdminRouter);
app.use('/api/plaintiff', PlaintiffRouter);
app.use('/api/lawyer', LawyerRouter);
app.use('/api/lf', LitigationFirmRouter);

CheckBidingTime.bidWindowClosure();

app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT} .....`);
});
