import passport from 'passport';
// import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Op } from 'sequelize';
import bcrypt from 'bcrypt';
import JwtPkg from "jsonwebtoken";
import validator from 'validator';

import * as dotenv from 'dotenv';
dotenv.config();

import checkEligibility from '../utils/check-eligibility.js';
import db from "../models/config.js";
const Users = db.Users;
const UserProfileDetail = db.UserProfileDetail;
const DailyActiveUser = db.DailyActiveUser;

const jwt = JwtPkg;

export default {

    login: async (req,res) => {
        let user_errors = {};
        // try {
            const {email,password} = req.body;
            const d = new Date();
            let day = d.getDate();
            let check_user_loggedin_today = null;

            if(validator.isEmpty(email)){
                user_errors.email =['email is required'];
            }

            if(validator.isEmpty(password)){
                user_errors.password = ['password is required'];
            }

            if(Object.keys(user_errors).length != 0){
                res.status(422).json({'message':'error occurred','errors':user_errors});
                return;
            }

            let result = await Users.findOne({ 
                where: { email: email }, 
                
                include: [
                    {
                        model:UserProfileDetail
                    }
                ]
            });
    
            if(result === null){
                user_errors.credentials = ['invalid credentials'];
                res.status(422).json({'message':'error occurred','errors':user_errors});
                return;
            }

            // if(result.status != 'approved'){
            // if(result.status != 'unblocked'){
            if(result.status == 'blocked'){
                user_errors.password = ['you can not login with blocked status, please contact admin'];
                res.status(422).json({'message':'error occurred','errors':user_errors});
                return;
            }

            const decode_password = await bcrypt.compare(password,result.password);
            if(!decode_password){
                user_errors.credentials = ['invalid credentials'];
                res.status(422).json({'message':'error occurred','errors':user_errors});
                return;
            }

            await checkEligibility.checkEmailVerification(res,email);

            const userId = result.id;
            const user_type = result.user_type
            const user_email = result.email
            const user_name = result.name

            check_user_loggedin_today = await DailyActiveUser.findOne({
                where:{
                    logged_in_user_id:userId,
                    reg_day:day
                }
            });

            // console.log(check_user_loggedin_today); return;
            if(!check_user_loggedin_today){
                await DailyActiveUser.create({
                    logged_in_user_id:userId,
                    reg_day:day
                });
            }

            jwt.sign({userId:userId,userName:user_name,userType:user_type,userEmail:user_email},process.env.SECRET,{expiresIn:'12h'}, (err, token) => {
                if(err){
                    user_errors.token = ['error while generating token'];
                    res.status(422).json({'success:':'false','message':'error occurred','errors':user_errors});
                    return;
                };

                res.status(200).json({'success':'true','user_details':result,'token':token });
                return;
            });

        // } catch (error) {
        //     let exception_error = {};
        //     exception_error.exception_error = [error.message];
        //     res.status(422).json({'message':'exception error','errors':exception_error});
        //     return;
        // }
    },

    logout: async (req,res) => {
             
    }
}