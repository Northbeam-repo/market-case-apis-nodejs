import express from 'express';
const app = express();
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

import multer from 'multer';
const upload = multer();
import CustomError from './utils/CustomError.js';

// import checkDirectUrlAccess from './middlewares/check-direct-url-access.js';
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

// cors: {
//     origin: ['http://localhost:3000','https://marketcase.clickysoft.app/'],
//     default: 'http://localhost:3000'
//   }

// app.use(express.urlencoded({ extended:true }));
// app.use(express.json());

app.use(express.json({ limit: '150mb' })); 
app.use(express.urlencoded({ limit: '150mb', extended: true }));

app.use(express.static('./public'));
app.use(express.static('images'));
app.set('view engine','ejs');

// app.use(express.static('./templates'));
// app.use(function(req, res, next) {
//     res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
//     res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
//     res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
//     res.setHeader('Access-Control-Allow-Credentials', true);
//     next();
// });

// app.use(upload.array());
// app.use(router);
// app.use(checkDirectUrlAccess);

app.use('/api', router);
app.use('/api/admin', AdminRouter);
app.use('/api/plaintiff', PlaintiffRouter);
app.use('/api/lawyer', LawyerRouter);
app.use('/api/lf', LitigationFirmRouter);


// app.use(router.all('*', (req,res,next) => {
//     const err = new CustomError('the route you are trying to access not found111', 404);
//     let user_errors = {};
//     user_errors.page_not_found  = [err.message];
//     next(res.status(404).json({'success':'false','error':'error occurred','errors':user_errors}));
// }))

CheckBidingTime.bidWindowClosure();
// CheckBidingTime.bidWindowClosureWithSpecificHours();

app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT} .....`);
});
