import { Op } from "sequelize";
import decodeJwtToken from '../utils/decode-jwt-token.js';
import db from "../models/config.js";

const UserCase = db.UserCase;

export default {
    checkCaseAvailability: async (req,res) => {
        
        try {
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);h
            
            UserCase.findOne({
                where:{
                    case_poster_id:logged_in_user.userId
                }
            }).then((response)=>{
                return true;
            }).catch((error)=>{
                res.status(422).json({'success':'false','message':'exception error','errors':error});
                return;    
            });

        } catch (error) {
            let exception_error = {};
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    }
}