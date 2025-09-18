import { Op } from "sequelize";
import decodeJwtToken from '../utils/decode-jwt-token.js';
import express from 'express';
const app = express()
import db from "../models/config.js";
const Users = db.Users;
const UserProfileDetail = db.UserProfileDetail;

export default {
    checkEmailVerification: async (res,email) => {
        let email_verify_result = await Users.findOne({
            where:{
                email:email,
                email_verified_at:{
                    [Op.not]: null
                }
            }
        });

        if(!email_verify_result){
            res.status(422).json({'success':'false','message':'please verify your account, check your email'});
            return;
        }
    },

    accountApprove: async (res,email) => {
        let account_status_result = await Users.findOne({
            where:{
                email:email,
                status:'approved'
            }
        });

        if(!account_status_result){
            res.status(422).json({'success':'false','message':'you can not post a case with this status'});
            return;
        }
    },

    checkProfilePercentage: async (req,res) => {
        let logged_in_user = null;            
        logged_in_user = decodeJwtToken(req,res);
        let personal_information_percentageous = 30;
        let personal_information_result = await UserProfileDetail.findOne({
            where:{user_id:logged_in_user.userId}
        });

        // Lawyer doesnt have marital status / occupation / employer
        // LF doesnt have occupation / employer
        if(logged_in_user.userType == 'lawyer'){
            
            personal_information_percentageous = (personal_information_result.dataValues.gender != null) ? personal_information_percentageous+=20 : personal_information_percentageous;
            personal_information_percentageous = (personal_information_result.dataValues.ethnicity != null) ? personal_information_percentageous+=20 : personal_information_percentageous;
            personal_information_percentageous = (personal_information_result.dataValues.profile_image != null) ? personal_information_percentageous+=30 : personal_information_percentageous;
        }else if(logged_in_user.userType == 'litigation_firm'){
            personal_information_percentageous = (personal_information_result.dataValues.gender != null) ? personal_information_percentageous+=20 : personal_information_percentageous;
            personal_information_percentageous = (personal_information_result.dataValues.ethnicity != null) ? personal_information_percentageous+=20 : personal_information_percentageous;
            personal_information_percentageous = (personal_information_result.dataValues.marital_status != null) ? personal_information_percentageous+=10 : personal_information_percentageous;
            personal_information_percentageous = (personal_information_result.dataValues.profile_image != null) ? personal_information_percentageous+=20 : personal_information_percentageous;
        }else{
            personal_information_percentageous = (personal_information_result.dataValues.gender != null) ? personal_information_percentageous+=10 : personal_information_percentageous;
            personal_information_percentageous = (personal_information_result.dataValues.ethnicity != null) ? personal_information_percentageous+=10 : personal_information_percentageous;
            personal_information_percentageous = (personal_information_result.dataValues.marital_status != null) ? personal_information_percentageous+=10 : personal_information_percentageous;
            personal_information_percentageous = (personal_information_result.dataValues.profile_image != null) ? personal_information_percentageous+=20 : personal_information_percentageous;
            personal_information_percentageous = (personal_information_result.dataValues.occupation != null) ? personal_information_percentageous+=10 : personal_information_percentageous;
            personal_information_percentageous = (personal_information_result.dataValues.employer != null) ? personal_information_percentageous+=10 : personal_information_percentageous;
        }
        
        let address_information_percentageous = 0;
        
        let address_information_result = await UserProfileDetail.findOne({
            where:{user_id:logged_in_user.userId}
        });

        address_information_percentageous = (address_information_result.dataValues.street != null) ? address_information_percentageous+=20 : address_information_percentageous;
        address_information_percentageous = (address_information_result.dataValues.house != null) ? address_information_percentageous+=20 : address_information_percentageous;
        address_information_percentageous = (address_information_result.dataValues.city != null) ? address_information_percentageous+=20 : address_information_percentageous;
        address_information_percentageous = (address_information_result.dataValues.zip_code != null) ? address_information_percentageous+=20 : address_information_percentageous;
        address_information_percentageous = (address_information_result.dataValues.country_region != null) ? address_information_percentageous+=20 : address_information_percentageous;
        
        let id_verification_information_percentageous = 0;
        
        let id_verification_result = await UserProfileDetail.findOne({
            where:{user_id:logged_in_user.userId}
        });

        id_verification_information_percentageous = (id_verification_result.dataValues.id_type != null) ? (id_verification_information_percentageous+=100) : id_verification_information_percentageous;
        
        let total_personal_information_percentageous = 30;
        let total_personal_information_result = await UserProfileDetail.findOne({
            where:{user_id:logged_in_user.userId}
        });

        if(logged_in_user.userType == 'lawyer'){
            total_personal_information_percentageous = (total_personal_information_result.dataValues.gender != null) ? total_personal_information_percentageous+=10 : total_personal_information_percentageous;
            total_personal_information_percentageous = (total_personal_information_result.dataValues.ethnicity != null) ? total_personal_information_percentageous+=10 : total_personal_information_percentageous;
            total_personal_information_percentageous = (total_personal_information_result.dataValues.profile_image != null) ? total_personal_information_percentageous+=10 : total_personal_information_percentageous;
        }else if(logged_in_user.userType == 'litigation_firm'){
            total_personal_information_percentageous = (total_personal_information_result.dataValues.gender != null) ? total_personal_information_percentageous+=5 : total_personal_information_percentageous;
            total_personal_information_percentageous = (total_personal_information_result.dataValues.ethnicity != null) ? total_personal_information_percentageous+=5 : total_personal_information_percentageous;
            total_personal_information_percentageous = (total_personal_information_result.dataValues.marital_status != null) ? total_personal_information_percentageous+=10 : total_personal_information_percentageous;
            total_personal_information_percentageous = (total_personal_information_result.dataValues.profile_image != null) ? total_personal_information_percentageous+=10 : total_personal_information_percentageous;
        }else{
            total_personal_information_percentageous = (total_personal_information_result.dataValues.gender != null) ? total_personal_information_percentageous+=5 : total_personal_information_percentageous;
            total_personal_information_percentageous = (total_personal_information_result.dataValues.ethnicity != null) ? total_personal_information_percentageous+=5 : total_personal_information_percentageous;
            total_personal_information_percentageous = (total_personal_information_result.dataValues.marital_status != null) ? total_personal_information_percentageous+=5 : total_personal_information_percentageous;
            total_personal_information_percentageous = (total_personal_information_result.dataValues.profile_image != null) ? total_personal_information_percentageous+=5 : total_personal_information_percentageous;
            total_personal_information_percentageous = (total_personal_information_result.dataValues.occupation != null) ? total_personal_information_percentageous+=5 : total_personal_information_percentageous;
            total_personal_information_percentageous = (total_personal_information_result.dataValues.employer != null) ? total_personal_information_percentageous+=5 : total_personal_information_percentageous;
        }
        
        let total_address_information_percentageous = 0;
        
        let total_address_information_result = await UserProfileDetail.findOne({
            where:{user_id:logged_in_user.userId}
        });

        total_address_information_percentageous = (total_address_information_result.dataValues.street != null) ? total_address_information_percentageous+=5 : total_address_information_percentageous;
        total_address_information_percentageous = (total_address_information_result.dataValues.house != null) ? total_address_information_percentageous+=5 : total_address_information_percentageous;
        total_address_information_percentageous = (total_address_information_result.dataValues.city != null) ? total_address_information_percentageous+=5 : total_address_information_percentageous;
        total_address_information_percentageous = (total_address_information_result.dataValues.zip_code != null) ? total_address_information_percentageous+=5 : total_address_information_percentageous;
        total_address_information_percentageous = (total_address_information_result.dataValues.country_region != null) ? total_address_information_percentageous+=5 : total_address_information_percentageous;
        
        let total_id_verification_information_percentageous = 0;
        
        let total_id_verification_result = await UserProfileDetail.findOne({
            where:{user_id:logged_in_user.userId}
        });

        total_id_verification_information_percentageous = (total_id_verification_result.dataValues.id_type != null) ? (total_id_verification_information_percentageous=15) : total_id_verification_information_percentageous;

        let total_profile_percentage = 0;
        total_profile_percentage = (total_personal_information_percentageous+total_address_information_percentageous+total_id_verification_information_percentageous);
        return [personal_information_percentageous,address_information_percentageous,id_verification_information_percentageous,total_profile_percentage];
    }
}