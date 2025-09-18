import bcrypt from 'bcrypt';
import fs, { readdirSync } from 'fs';
import validator from 'validator';

import PDFDocument from 'pdfkit';
import pkg from 'pdfkit';
import node_path from "path";
import ejs from 'ejs';
import path from 'path';
import { URL } from 'url';
import { Op, where } from 'sequelize';
import decodeJwtToken from '../utils/decode-jwt-token.js';
import checkAvailability from '../utils/check-availablity.js';

import db from "../models/config.js";
const Users = db.Users;
const UserProfileDetail = db.UserProfileDetail;
const LawyerBarRegistration = db.LawyerBarRegistration;
const ProfileCaseCreationTime = db.ProfileCaseCreationTime;
const NotificationSetting = db.NotificationSetting;

import mailer from '../utils/mailer.js';
import checkEligibility from '../utils/check-eligibility.js';

const dir_path = 'public/';
let age = '';
const __dirname = new URL('.', import.meta.url).pathname;

export default {
    
    listUsers: async (req,res) => {
        try {

            let user_errors = {};
            let where_clause = null;
            const { search_key } = req.body;

            let search_terms = search_key.length >= 1 ? search_key : ['plaintiff','lawyer','litigation_firm'];
            if(search_key.length >= 1){
                where_clause = {
                    [Op.not]:[
                        {user_type:'admin'}
                    ],
                    [Op.or]: {
                        name: {
                            [Op.like]: `%${search_key}%`
                        },
                        
                        user_type: {
                            [Op.like]: `%${search_key}%`
                        }
                    }
                }
            }else{
                where_clause = {
                    [Op.not]:[
                        {user_type:'admin'}
                    ],
                }
            }

            if(validator.isEmpty(req.body.offset)){
                user_errors.offset = ['offset is required'];
            }

            if(validator.isEmpty(req.body.limit)){
                user_errors.limit = ['limit is required'];
            }

            if(Object.keys(user_errors).length != 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }
            
            const offset1 = parseInt(req.body.offset);
            const limit = parseInt(req.body.limit);

            let qResult = await Users.findAll({
                where:where_clause,
                attributes:{
                    exclude:['password']
                },
                include:[
                    {
                        model:UserProfileDetail,
                    }
                ],
                offset: offset1,
                limit: limit
            });

            const page_no = 0;
            const no_of_records_per_page = req.body.limit;
            const offset = (page_no-1) * no_of_records_per_page; 
            const response = await Users.count({
                where:where_clause
            });
    
            const total_pages = Math.ceil(response / no_of_records_per_page);
            
            if(!qResult){
                res.status(422).json({'success':'false','message':'no data found'});
                return;
            }
            res.status(200).json({'success':'true','data':qResult,'total_pages':total_pages});
            return;
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message]
            res.status(422).json({'success':'false','message':exception_error});   
            return;
        }
    },
    
    listCurrentUserInfo: async (req,res) => {
        
        try {
            let user_errors = {};
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);

            // console.log("proceeded", logged_in_user);
            // return;
            // console.log(logged_in_user_id);
            // return;
            // user_errors.user_id = ['please provide user id'];
            // if(validator.isEmpty(req.body.user_id)){
            //     res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
            //     return;
            // }
            // console.log("proceed")
            const user_information = await Users.findOne({
                where: {
                    // id: req.body.user_id
                    id:logged_in_user.userId
                },
                include: [
                    {
                        model: UserProfileDetail
                    },
                    {
                        model:LawyerBarRegistration
                    }
                ],
                attributes: {
                    exclude:['password','verification_code']
                }
            });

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

            res.status(200).json({'success':'true','data':user_information,'personal_information_percentageous':personal_information_percentageous,'address_information_percentageous':address_information_percentageous,'id_verification_percentageous':id_verification_information_percentageous,'total_profile_percentage':total_profile_percentage});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    listUserInfoById: async (req,res) => {
        
        try {
            let user_errors = {};
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);

            const user_information = await Users.findOne({
                where: {
                    id: req.body.user_id
                    // id:logged_in_user.userId
                },
                include: [
                    {
                        model: UserProfileDetail
                    },
                    {
                        model:LawyerBarRegistration
                    }
                ],
                attributes: {
                    exclude:['password','verification_code']
                }
            });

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

            res.status(200).json({'success':'true','data':user_information,'personal_information_percentageous':personal_information_percentageous,'address_information_percentageous':address_information_percentageous,'id_verification_percentageous':id_verification_information_percentageous,'total_profile_percentage':total_profile_percentage});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    signup: async (req,res) => {
        let user_errors = {};
        try {

            let date_time_object = new Date();
            let month = date_time_object.getMonth()+1;
            const random_number = Math.floor(Math.random() * 899999 + 100000);
            let user_payload = {};
            const {first_name,middle_name,last_name,email,password,password_confirmation,dob,user_type,term_condition} = req.body;
            
            if(validator.isEmpty(first_name)) {
                user_errors.first_name = ['first name is required'];
            }

            if(validator.isEmpty(last_name)){
                user_errors.last_name = ['last name is required'];
            }

            if(validator.isEmpty(email)){
                user_errors.email = ['email address is required'];
            }

            if(validator.isEmpty(password)){
                user_errors.password = ['password is required'];
            }

            if(validator.isEmpty(dob)){
                user_errors.dob = ['Date of Birth is required'];
            }

            if(validator.isEmpty(term_condition) || term_condition === 'false' || term_condition === false ){
                user_errors.term_condition = ['please agree terms and conditions'];
            }

            if(Object.keys(user_errors).length != 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            if(!validator.isEmail(email)){
                user_errors.email = ['invalid email address'];
            }

            if(password.length < 8){
                user_errors.password = ['password must be 8 characters long'];
            }

            const lower_case= new RegExp('(?=.*[a-z])');
            const upper_case= new RegExp('(?=.*[A-Z])');
            const numeric_values= new RegExp('(?=.*[0-9])');
            const special_characters =  new RegExp('(?=.*[!@#\$%\^&\*])');
            const eight_characters =  new RegExp('(?=.{8,})');
            
            if(!lower_case.test(password)){
                user_errors.password = ['password must contain small alphabets'];
            }
            
            if(!upper_case.test(password)){
                user_errors.password = ['password must contain capital alphabets'];
            }
                
            if(!numeric_values.test(password)){
                user_errors.password = ['password must contain numeric characters'];
            }
                    
            if(special_characters.test(password) == false){
                user_errors.password = ['password must contain special characters'];
            }
            
            if(password != password_confirmation){
                user_errors.password = ['password does not match with confirm password'];
            }
            
            if(dob){
                const dobArr = dob.split('-');
                const dateObj = new Date();
                const current_year = dateObj.getFullYear();
                age = (current_year - dobArr[0]);
            }

            if(dob && age < 18){
                user_errors.dob = ['you are under age and can not register on market case'];
            }
            
            if(validator.isEmpty(user_type)){
                user_errors.user_type = ['please provide user type'];
            }

            let current_date_time = null;
            let reg_at = null;
            let approved_at = null;
            current_date_time = new Date(new Date().getTime());
            reg_at = current_date_time.toString()
            approved_at = current_date_time.toString()

            const hashed_password = await bcrypt.hash(password,10);
            
            if(user_type == 'plaintiff'){
                user_payload = {
                    name: `${first_name} ${last_name}`,
                    email: email,
                    password: hashed_password,
                    user_type: user_type,
                    verification_code: random_number,
                    status:'approved', // additional in plaintiff
                    approved_at:approved_at,
                    reg_month:month,
                    reg_at:reg_at
                }
            }else{
                user_payload = {
                    name: `${first_name} ${last_name}`,
                    email: email,
                    password: hashed_password,
                    user_type: user_type,
                    verification_code: random_number,
                    reg_month:month,
                    reg_at:reg_at
                }
            }

            
            if(Object.keys(user_errors).length != 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }
            
            const user_result = await Users.create(user_payload)
            if(!user_result.dataValues){
                user_errors.db_error = ['something went wrong, user basic information can not be inserted'];
            }
            
            const user_update_profile_payload = {
                first_name:first_name,
                middle_name:middle_name,
                last_name:last_name,
                dob:dob,
                user_id:user_result.id
            }
            
            const result_profile = await UserProfileDetail.create(user_update_profile_payload);
            if(!result_profile){
                user_errors.db_error = ['something went wrong, user profile information can not be inserted'];
            }

            if(user_type == 'plaintiff'){
                if(checkAvailability.checkCaseAvailability != true){
                    let from_time = new Date(new Date().getTime());
                    from_time = from_time.toString();
                    await ProfileCaseCreationTime.create({
                        user_id:user_result.id,
                        from_time:from_time
                    });
                }
            }

            await NotificationSetting.create({
                notifiable_id:user_result.id
            });

            if(Object.keys(user_errors).length != 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            fs.mkdir(dir_path+user_result.id,
                { recursive: true },
                (err) => {
                    if (err) {
                        return console.error(err);
                    }
                });
                
                fs.mkdir(dir_path+user_result.id+'/personal_documents',{ recursive:true },
            (err) => {
                if (err) {
                    return console.error(err);
                }
            });

            fs.mkdir(dir_path+user_result.id+'/case_documents',{ recursive:true },
            (err) => {
                if (err) {
                    return console.error(err);
                }
            });

            fs.mkdir(dir_path+user_result.id+'/chat_documents',{ recursive:true },
            (err) => {
                if (err) {
                    return console.error(err);
                }
            });
            
            let mailOptions = null;

            ejs.renderFile(path.join(__dirname, '../public/views/templates/account-verification.ejs'), {random_number}, (err,data) => {
                
                const market_case_email = 'no-reply@domain.com';
                mailOptions = {
                    from: `MarketCase <${market_case_email}>`,
                    to: email,
                    subject: 'User Registration',
                    html: data
                };
                
            })
            await mailer(res,email,mailOptions);
            
        } catch (error) {
            user_errors.email = [error];
            if(error.errors){
                user_errors.email = [error.errors[0].message];
            }else{
                user_errors.type_error = [error.parent.sqlMessage];
            }

            res.status(422).json({'success':'false','message':'exception error','errors':user_errors});
            return;
        }
    },

    resendVerificationCode: async (req,res) => {
        let user_errors = {};
        try {
            
            const { email } = req.body;
            if(validator.isEmpty(email)){
                user_errors.email = ['email is required'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            const random_number = Math.floor(Math.random() * 899999 + 100000);

            
            let qResultF  = await Users.findOne({
                where:{
                    email:email
                }
            });

            if(!qResultF){
                user_errors.email = ['no record found for this email']
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }
            
            let qResult  = await Users.update({
                verification_code:random_number
            },{
                where:{
                    email:email
                }
            });

            if(!qResult){
                user_errors.email = ['verification code could not be generated']
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            // let random_number = qResult.verification_code;
            let mailOptions = null;
            ejs.renderFile(path.join(__dirname, '../public/views/templates/account-verification.ejs'), {random_number}, (err,data) => {
                
                const market_case_email = 'no-reply@marketcase.com';
                mailOptions = {
                    from: `MarketCase <${market_case_email}>`,
                    to: email,
                    subject: 'Verification Code',
                    html: data
                };

            });
            await mailer(res,email,mailOptions);

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    verifyAccount: async (req,res) => {
        let user_errors = {};
        try {

            const { verification_code } = req.body;
            
            if(validator.isEmpty(verification_code)){
                user_errors.verification_code = ['please provide verification code'];
                res.status(422).json({'success':'true','message':'error occurred','errors':user_errors});
                return;
            }

            const result = await Users.findOne({
                where:{
                    verification_code:req.body.verification_code
                }
            });
            
            if(!result){
                user_errors.verification_code = ['something went wrong, your verification code mismatched'];
            }

            const updateVerification = await Users.update(
                {
                    email_verified_at:Date.now()
                },
                {
                    where:{
                        verification_code:req.body.verification_code
                    }
                }
            );
            
            if(!updateVerification){
                user_errors.db_error = ['something went wrong, your verification code could not be updated'];
            }

            if(Object.keys(user_errors).length != 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            res.status(200).json({'success':'true','message':'your account verified successfully'});
            return;
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    updateProfileStep1: async (req,res) => {
        
        let user_errors = {};
        try {
            let payload_update_profile = null;
            let user_id = 0;
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            
            if(validator.isEmpty(req.body.first_name)){
                user_errors.first_name = ['first name is required'];
            }

            if(validator.isEmpty(req.body.last_name)){
                user_errors.last_name = ['last name is required'];
            }
            
            if(validator.isEmpty(req.body.dob)){
                user_errors.dob = ['DOB is required'];
            }
            
            if(req.body.dob){
                const dobArr = req.body.dob.split('-');
                const dateObj = new Date();
                const current_year = dateObj.getFullYear();
                age = (current_year - dobArr[0]);
            }

            if(req.body.dob && age < 18){
                user_errors.dob = ['you are under age and can not register on market case'];
            }

            if(validator.isEmpty(req.body.gender)){
                user_errors.gender = ['gender is required'];
            }

            if(validator.isEmpty(req.body.ethnicity)){
                user_errors.ethnicity = ['Ethnicity is required'];
            }

            if(validator.isEmpty(req.body.phone_number)){
                user_errors.phone_number = ['phone number is required'];
            }

            if(req.body.phone_number.length > 12){
                user_errors.phone_number = ['phone number must not greater than 12 digits'];
            }

            if(logged_in_user.userType != 'lawyer'){
                if(validator.isEmpty(req.body.marital_status)){
                    user_errors.marital_status = ['marital status is required'];
                }
            }

            
            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            if(req.body.hasOwnProperty('law_firm_name')){
                
                const {first_name,middle_name,last_name,dob,gender,ethnicity,marital_status,phone_number,occupation,employer,law_firm_name,law_firm_url,state} = req.body;
                user_id = req.body.user_id;
                payload_update_profile = {
                    first_name:first_name,
                    middle_name:middle_name,
                    last_name:last_name,
                    dob:dob,
                    gender:gender,
                    ethnicity:ethnicity,
                    phone_number:phone_number,
                    occupation:occupation,
                    employer:employer,
                    firm_name:law_firm_name,
                    url:law_firm_url,
                    // firm_address:firm_address,
                    state:state
                }

                if(validator.isEmpty(law_firm_name)){
                    user_errors.law_firm_name = ['firm name is required'];
                }

                if(validator.isEmpty(law_firm_url)){
                    user_errors.law_firm_url = ['firm url is required'];
                }

                // if(validator.isEmpty(firm_address)){
                //     user_errors.firm_address = ['firm address is required'];
                // }

                // if(validator.isEmpty(req.body.bar_addmitance_date[0].month) || validator.isEmpty(req.body.bar_addmitance_date[0].day) || validator.isEmpty(req.body.bar_addmitance_date[0].year || validator.isEmpty(req.body.bar_addmitance_date[0].state_id))){
                //     user_errors.bar_addmitance_date = ['all fields of bar admittance date are required'];
                // }

                // if(validator.isEmpty(req.body.bar_addmitance_date[0].month)){
                //     if(validator.isEmpty(req.body.bar_addmitance_date[0].day)){
                //         if(validator.isEmpty(req.body.bar_addmitance_date[0].year)){
                //             if(validator.isEmpty(req.body.bar_addmitance_date[0].state_id)){
                //                 user_errors.bar_addmitance_date = ['all fields of bar admittance date are required'];
                //             }
                //         }

                //     }
                // }

                if(Object.keys(user_errors).length > 0){
                    res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                    return;
                }

                // From here
                // let bar_addmitance_date1 = [
                //     {
                //         "month": "",
                //         "day": "6",
                //         "year": "2017",
                //         "state_id": "4",
                //         "user_id": "8"
                //     },
                //     {
                //         "month": "1",
                //         "day": "4",
                //         "year": "2019",
                //         "state_id": "3",
                //         "user_id": "8"
                //     }
                // ];

                // if(req.body.bar_addmitance_date[0].hasOwnProperty('month') && req.body.bar_addmitance_date[0].hasOwnProperty('day') && req.body.bar_addmitance_date[0].hasOwnProperty('year') == "" && req.body.bar_addmitance_date[0].hasOwnProperty('state_id') == null){
                //     user_errors.month = ['minimum one Bar Admittance Date is required'];
                //     res.status(422).json({'success':'true','message':'error occurred','errors':user_errors});
                //     return;
                // }
                for(let items of req.body.bar_addmitance_date){
                    

                    if(Object.keys(items.month) == ""){
                        user_errors.month = ['month is required'];
                        res.status(422).json({'success':'true','message':'error occurred','errors':user_errors});
                        return;
                    }

                    if(Object.keys(items.day) == ""){
                        user_errors.day = ['day is required'];
                        res.status(422).json({'success':'true','message':'error occurred','errors':user_errors});
                        return;
                    }

                    if(Object.keys(items.year) == ""){
                        user_errors.year = ['year is required'];
                        res.status(422).json({'success':'true','message':'error occurred','errors':user_errors});
                        return;
                    }

                    if(Object.keys(items.state_id) == null || Object.keys(items.state_id) == '' || Object.keys(items.state_id).length <= 0){
                        user_errors.year = ['state is required'];
                        res.status(422).json({'success':'true','message':'error occurred','errors':user_errors});
                        return;
                    }
                }
                // To here
                const check_bar_reg_states = req.body.bar_addmitance_date.filter(element =>{
                    if(element.hasOwnProperty('state_id')){
                        return true;
                    }else{
                        return false;
                    }
                });
        
                if(check_bar_reg_states.length <= 0){
                    await LawyerBarRegistration.destroy({
                        where:{
                            user_id:req.body.bar_addmitance_date[0]?.user_id
                        }
                    });
                }else{           
                    for(const delete_multiple of req.body.bar_addmitance_date){
                        await LawyerBarRegistration.destroy({
                            where:{
                                user_id:delete_multiple.user_id,
                                // state_id:delete_multiple.state_id
                            }
                        })
                    }

                    await LawyerBarRegistration.bulkCreate(req.body.bar_addmitance_date);
                }
            }else if(req.body.hasOwnProperty('litigation_firm_name')){
                const {first_name,middle_name,last_name,dob,gender,ethnicity,marital_status,phone_number,occupation,employer,litigation_firm_name,firm_phone_number,litigation_firm_url} = req.body;
                user_id = req.body.user_id;
                payload_update_profile = {
                    first_name:first_name,
                    middle_name:middle_name,
                    last_name:last_name,
                    dob:dob,
                    gender:gender,
                    ethnicity:ethnicity,
                    marital_status:marital_status,
                    phone_number:phone_number,
                    occupation:occupation,
                    employer:employer,
                    firm_name:litigation_firm_name,
                    firm_phone_number:firm_phone_number,
                    // firm_email:firm_email,
                    url:litigation_firm_url,
                    // firm_address:firm_address
                }
                
                if(validator.isEmpty(litigation_firm_name)){
                    user_errors.litigation_firm_name = ['firm name is required'];
                }
                
                // if(validator.isEmpty(firm_email)){
                //     user_errors.firm_email = ['firm email is required'];
                // }
                
                if(validator.isEmpty(firm_phone_number)){
                    user_errors.firm_phone_number = ['firm phone number is required'];
                }

                if(firm_phone_number.length > 12){
                    user_errors.firm_phone_number = ['firm phone number must not greater than 12 digits'];
                }
                
                if(validator.isEmpty(litigation_firm_url)){
                    user_errors.litigation_firm_url = ['firm url is required'];
                }

                // if(validator.isEmpty(firm_address)){
                //     user_errors.firm_address = ['firm address is required'];
                // }

                // if(validator.isEmpty(req.body.marital_status)){
                //     user_errors.marital_status = ['marital status is required'];
                // }

                if(Object.keys(user_errors).length > 0){
                    res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                    return;
                }

            }else{
                const {first_name,middle_name,last_name,dob,gender,ethnicity,marital_status,phone_number,occupation,employer} = req.body;
                user_id = req.body.user_id;
                payload_update_profile = {
                    first_name:first_name,
                    middle_name:middle_name,
                    last_name:last_name,
                    dob:dob,
                    gender:gender,
                    ethnicity:ethnicity,
                    marital_status:marital_status,
                    phone_number:phone_number,
                    occupation:occupation,
                    employer:employer
                }

                if(validator.isEmpty(req.body.marital_status)){
                    user_errors.marital_status = ['marital status is required'];
                    res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                    return;
                }
            }
            
            const result = await UserProfileDetail.update(payload_update_profile,{
                where:{
                    // user_id:user_id
                    user_id:logged_in_user.userId
                }
            });
                
            if(!result){
                user_errors.db_error = ['something went wrong, your profile could not be updated'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;                
            }
                
            res.status(200).json({'success':'true','message':'profile updated'});
            return;
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },
    
    updateProfileStep2: async (req,res) => {   
        try {
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            let user_errors = {};
            const {street,house,city,zip_code,state,country_region,user_id} = req.body;
            
            if(validator.isEmpty(street)){
                user_errors.street = ['street is required'];
            }

            if(validator.isEmpty(house)){
                user_errors.house = ['house is required'];
            }

            if(validator.isEmpty(city)){
                user_errors.city = ['city is required'];
            }

            if(validator.isEmpty(state)){
                user_errors.state = ['state is required'];
            }

            if(validator.isEmpty(zip_code)){
                user_errors.zip_code = ['zip code is required'];
            }

            if(!validator.isNumeric(zip_code)){
                user_errors.zip_code = ['zip code must be numeric'];
            }

            if(validator.isEmpty(country_region)){
                user_errors.country_region = ['country region is required'];
            }

            if(Object.keys(user_errors).length){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }
            
            let payload = {
                street:street,
                house:house,
                city:city,
                state:state,
                zip_code:zip_code,
                country_region:country_region
            }

            const qResult = await UserProfileDetail.update(payload,{
                where:{
                    // user_id:user_id
                    user_id:logged_in_user.userId
                }
            });

            if(!qResult){
                user_errors.db_error = ['something went wrong, your profile could not be updated'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            // profileCompletionMeter.updateProfileStep2Meter(req);

            res.status(200).json({'success':'true','message':'profile updated'});
            return

        } catch (error) {            
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    updateProfileStep3: async (req,res) => { 
        try {
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            let user_errors = {};
            let check_bar_certificate = null;
            if(req.body.id_type){
                if(req.body.id_type == "passport"){

                    if(req.files){
                        if(req.files.length >= 1){
                            if(req.files[0].fieldname != 'id_front'){
                                user_errors.id_front = ['please add passport front side'];
                                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                                return;
                            }
                        }

                        if(req.files.length <= 0){
                            user_errors.id_front = ['please add passport front side'];
                            res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                            return;
                        }

                        check_bar_certificate = req.files.filter(element =>{
                            if(element.fieldname.includes('bar_certificate')){
                                return true;
                            }
                        });
    
                        if(logged_in_user.userType == 'lawyer'){
                            if(check_bar_certificate.length <= 0){
                                user_errors.bar_certificate = ['bar certificate is required'];
                                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                                return;
                            }
                        }
                    }

                    let id_front_name = req.files[0].path.replace('public\\','');
                    id_front_name = id_front_name.replaceAll('\\','/');

                    await UserProfileDetail.update({
                        id_type:req.body.id_type,
                        id_front:id_front_name,
                        id_back:''
                    },{
                        where:{
                            user_id:req.body.user_id
                        }
                    });
                    
                    if(check_bar_certificate.length > 0){
                        let bar_certificate = check_bar_certificate[0].path.replace('public\\','');
                        bar_certificate = bar_certificate.replaceAll('\\','/');
        
                        const gg = await UserProfileDetail.update({
                            bar_certificate:bar_certificate
                        },{
                            where:{
                                user_id:req.body.user_id
                            }
                        });
                    }

                }else{

                    if(req.files){
                        if(req.files.length >= 1){
                            if(req.files[0].fieldname != 'id_front'){
                                user_errors.id_front = ['front side of the id is required'];
                            }
                            
                            const check_back_side_id = req.files.filter(element =>{
                                if(element.fieldname.includes('id_back')){
                                    return true;
                                }
                            });

                            if(check_back_side_id.length <= 0){
                                user_errors.id_back = ['back side of the id is required'];
                            }

                            check_bar_certificate = req.files.filter(element =>{
                                if(element.fieldname.includes('bar_certificate')){
                                    return true;
                                }
                            });
                            
                            if(logged_in_user.userType == 'lawyer'){
                                if(check_bar_certificate.length <= 0){
                                    user_errors.bar_certificate = ['bar certificate is required'];
                                }
                            }

                            if(Object.keys(user_errors).length > 0){
                                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                                return;
                            }
                        }else{
                            user_errors.id_front = ['front sides of the id is required'];
                            user_errors.id_back = ['back side of the id is required'];

                            if(Object.keys(user_errors).length > 0){
                                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                                return;
                            }

                        }

                    }

                    let id_front_name = req.files[0].path.replace('public\\','');
                    id_front_name = id_front_name.replaceAll('\\','/');

                    let id_back_name = req.files[1].path.replace('public\\','');
                    id_back_name = id_back_name.replaceAll('\\','/');
                    
                    await UserProfileDetail.update({
                        id_type:req.body.id_type,
                        
                        id_front:id_front_name,
                        id_back:id_back_name,
                        
                    },{
                        where:{
                            user_id:req.body.user_id
                        }
                    });   

                    if(check_bar_certificate.length > 0){
                        let bar_certificate = check_bar_certificate[0].path.replace('public\\','');
                        bar_certificate = bar_certificate.replaceAll('\\','/');
        
                        await UserProfileDetail.update({
                            bar_certificate:bar_certificate
                        },{
                            where:{
                                user_id:req.body.user_id
                            }
                        });
                    }
                }
            }

            res.status(200).json({'success':'true','message':'profile updated'});
            return;
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    updateProfileImage: async (req,res) => {
        
        try {
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            let user_errors = {};
            let new_profile_image = null;
            if(req.file){
                if(req.file.fieldname.length <= 0){
                    user_errors.profile_image = ['please select your profile picture'];
                    res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                    return;
                }

                // let profile_image = req.file.path.replace('public\\','');
                // new_profile_image = profile_image.replaceAll('\\','/');
                // let new_profile_image = (req.file ? `${req.file.destination}${req.file.originalname}` : '');
                new_profile_image = `${req.file.destination}${req.file.originalname}`;
            }else{
                new_profile_image = null;
            }

            const qResult = await UserProfileDetail.update({
                profile_image:new_profile_image
                // profile_image:`${req.file.destination}${req.file.originalname}`
            },
            {
                where:{
                    user_id:req.body.user_id
                }
            });

            if(!qResult){
                user_errors.db_error = ['profile picture could not be updated'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            let user_information = await Users.findOne({
                where:{
                    id:req.body.user_id
                },

                attributes:{
                    exclude:['password']
                },
                include:[
                    {
                        model:UserProfileDetail,
                    }
                ]
            });

            res.status(200).json({'success':'true','data':user_information,'message':'profile picture updated'});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    // Agreement
    LFLawyerMCAgreement: async (req,res) => {
        let user_errors = {};
        let new_signature_image = "";
        try {

            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            const { agreement_date, agreement_content } = req.body;
            
            if(!req.files[1].fieldname == 'mc_lf_lawyer_agreement'){
                user_errors.mc_lf_lawyer_agreement = ['agreement with market case is required']
            }

            
            if(validator.isEmpty(agreement_date)){
                user_errors.agreement_date = ['agreement date is required'];
            }
            
            if(validator.isEmpty(agreement_content)){
                user_errors.agreement_content = ['agreement content is required'];
            }
            
            if(req.files.length <= 0){
                user_errors.agreement_signature = ['agreement signature is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'true','message':'error occurred','errors':user_errors});
                return;
            }
            
            let signature_image = req.files[0].path.replace('public\\','');
            new_signature_image = signature_image.replaceAll('\\','/');
            
            let doc_path = `public/${logged_in_user.userId}/personal_documents/${logged_in_user.userName}_mc_agreement.pdf`;
            let mc_lf_lawyer_agreement = req.files[1].fieldname == 'mc_lf_lawyer_agreement' && req.files[1].path;
            // console.log(new_signature_image); return;
            const agreement_signature_result = await UserProfileDetail.update(
                {
                    lf_lawyer_mc_agreement_doc:doc_path, // This be removed bcoz this (mc_lf_lawyer_agreement) field is added under in this payload
                    mc_agreement_signature:new_signature_image,
                    agreement_date:agreement_date,
                    mc_lf_lawyer_agreement:mc_lf_lawyer_agreement
                },
                {
                    where:{
                        user_id:logged_in_user.userId
                    }
                }
            );

            if(!agreement_signature_result){
                user_errors.db_error = ['signature can not be added in db']
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            // Create a agreement document between LF/Lawyer and MC
            const doc = new PDFDocument();
            let path1 = node_path.resolve(`./public/${logged_in_user.userId}/personal_documents/${logged_in_user.userName}_mc_agreement.pdf`);
            doc.pipe(fs.createWriteStream(path1));

            let pdf_fonts = node_path.resolve('./public/fonts/New Aeonik Trials/aeoniktrial-regularitalic.otf')
            doc
            .font(pdf_fonts)
            .fontSize(12)
            .text(`${agreement_content}`, 100, 100);


            // Add another page
            // doc
            //   .font(pdf_fonts)
            //   .addPage()
            //   .fontSize(25)
            //   .text(agreement_content, 100, 100);

            // Finalize PDF file
            doc.end();

            res.status(200).json({'success':'true','message':'agreement recorded'});
            return;


        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    updateDescription: async (req,res) => {
        try {
            let user_errors = {};
            const { about } = req.body;

            if(validator.isEmpty(about)){
                user_errors.about = ['Description is required'];
            }

            if(about.length <= 4){
                user_errors.about = ['At least 5 characters must be in Description '];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'status':'false','message':'error occurred','errors':user_errors});
                return;
            }

            const update_description = await UserProfileDetail.update({
                about:req.body.about
            },
            {
                where:{
                    user_id:req.body.user_id
                }
            });

            if(!update_description){
                user_errors.db_error = ['description could not be updated'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }
            res.status(200).json({'success':'true','message':'error occurred','errors':user_errors});
            return;
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    updateUserStatus: async (req,res) => {

        let user_errors = {};
        try {

            const get_user_info = await Users.findOne({
                where:{
                    id:req.body.user_id
                }
            });

            let status = get_user_info.status;
            let new_status = null;
            if(status == 'blocked'){
                new_status = 'unblocked'
            }else{
                new_status = 'blocked'
            }

            const qResult = await Users.update(
                {
                    // status:req.body.status
                    status:new_status
                },
                {
                where:{
                    id:req.body.user_id
                }
            });

            if(!qResult){
                user_errors.db_error = ['status can not be changed'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            res.status(200).json({'success':'true','message':'user status changed'});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    approveProfile: async (req,res) => {
        try {

            let user_errors = {};

            if(validator.isEmpty(req.body.user_id)){
                user_errors.user_id = ['user id is required'];
                res.status({'success':'true','message':'error occurred','errors':user_errors});
                return;
            }
            
            await Users.update({
                approved_at:Date.now(),
                status:'approved'
            },{
                where:{
                    id:req.body.user_id
                }
            }).then((response)=>{
                res.status(200).json({'success':'true','message':'profile approved'});
                return;
            }).catch((error)=>{
                res.status(422).json({'success':'false','message':'profile could not be approved'});
                return;
            });
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    }
}