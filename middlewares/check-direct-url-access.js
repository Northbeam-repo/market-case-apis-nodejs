import decodeJwtToken from '../utils/decode-jwt-token.js';
import url from 'url';
import express from 'express';
import db from '../models/config.js';
const sequelize = db.sequelize;
const CaseDocument = db.CaseDocument;

const app = express()
// export default app.use((req,res,next) => {

const checkDirectUrlAccess = async (req,res,next) => {


    let user_errors = {};
    let logged_in_user = null;            
    logged_in_user = decodeJwtToken(req,res);

    console.log(req.url);
    const req_url = url.parse(req.url, true);
    const url_array = req_url.path.split('/');
    console.log(url_array[3]);

    const check_case_assign = await CaseDocument.findOne({
        where:{
            id:url_array[3],
            user_id:logged_in_user.userId
        }
    });

    console.log(check_case_assign);
    next();
}

export default checkDirectUrlAccess;
// });