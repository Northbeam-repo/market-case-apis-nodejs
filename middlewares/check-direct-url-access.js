import db from '../models/config.js';

const checkDirectUrlAccess = async (req,res,next) => {
    next();
}
export default checkDirectUrlAccess;
