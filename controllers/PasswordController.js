import bcrypt from 'bcrypt';
import forgotPasswordMailer from "../utils/forgot-password-mailer.js";
import ejs from 'ejs';
import path from 'path';
import { URL } from 'url';
import db from "../models/config.js";
import validator from 'validator';
const ForgotPassword = db.ForgotPassword;
const Users = db.Users;
const __dirname = new URL('.', import.meta.url).pathname;

export default {

    forgotPasswordRequest: async (req,res) => {    
        let user_errors = {};
        let exception_error = {};
        try {

            const { email } = req.body;

            if(validator.isEmpty(email)){
                user_errors.email  = [`please enter email address`];
                res.status(422).json({'success':'false','message':'error occured','errors':user_errors})
                return;
            }

            if(!validator.isEmail(email)){
                user_errors.email  = [`invalid email address`];
                res.status(422).json({'success':'false','message':'error occured','errors':user_errors})
                return;
            }

            const result = await Users.findOne({
                where:{
                    email:email
                }
            });
            
            if(!result){
                user_errors.email  = [`email address is not available in our record`];
                res.status(422).json({'success':'false','message':'error occured','errors':user_errors});
                return;
            }

            const check_verify_code = await ForgotPassword.findOne({
                where:{
                    user_id:result.id
                }
            });

            const pass_verification_code = Math.floor(Math.random() * 899999 + 100000);

            if(!check_verify_code){
                
                let payload = {
                    user_id:result.id,
                    otp:pass_verification_code
                }

                let verify_code_get = await ForgotPassword.create(payload);
                if(!verify_code_get){
                    user_errors.verification_code  = [`something went wrong, verification code could not be generated`];
                    res.status(422).json({'success':'false','message':'error occurred',errors:user_errors})
                    return;
                }
            }else{
                
                let payload = {
                    otp:pass_verification_code
                }

                let verify_code_get = await ForgotPassword.update(
                    payload,
                    {
                        where: {
                            user_id:result.id
                        }
                    }
                )

                if(!verify_code_get){
                    user_errors.verification_code  = [`something went wrong, verification code could not be generated`];
                    res.status(422).json({'success':'false','message':'error occured',errors:user_errors})
                    return;
                }
            }

            let market_case_email = 'no-reply@domain.com';
            // let mailOptions = null;
            // ejs.renderFile(path.join(__dirname, '../public/views/templates/reset-password.ejs'), {pass_verification_code}, (err,data) => {
                
            //     // const market_case_email = 'no-reply@domain.com';
            //     mailOptions = {
            //         from: `MarketCase <${market_case_email}>`,
            //         to: email,
            //         subject: 'Forgot Password Request',
            //         html: data
            //     };
                
            // })

            const mailOptions = {
                from: `MarketCase <${market_case_email}>`,
                to: email,
                subject: 'Forgot Password Request',
                html: `<h1>Verification Code</h1><p>Your password verification code is: </p>https://staging.marketcase.com/reset-password/${pass_verification_code}`
            };

            forgotPasswordMailer(res,email,mailOptions);
        } catch (error) {
            exception_error.exception_error = [error]
            res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
            return;
        }
    },

    updatePassword: async (req,res) => {

        let user_errors = {};
        let exception_error = {};
        try {
            if(req.params.code){
                
                const code = req.params.code;

                const lower_case= new RegExp('(?=.*[a-z])');
                const upper_case= new RegExp('(?=.*[A-Z])');
                const numeric_values= new RegExp('(?=.*[0-9])');
                const special_characters =  new RegExp('(?=.*[!@#\$%\^&\*])');
                const eight_characters =  new RegExp('(?=.{8,})');

                const qResult = await ForgotPassword.findOne({
                        where:{
                            otp:code,
                            active:'1'
                        }
                });

                if(!qResult){
                    user_errors.password = [`This link has been expired, please request again to reset your password`];
                }

                if(validator.isEmpty(req.body.new_password)){
                    user_errors.password = [`new password is required`];
                }

                if(validator.isEmpty(req.body.password_confirmation)){
                    user_errors.password_confirmation = [`confirm password is required`];
                }

                if(req.body.new_password.length < 8){
                    user_errors.password = ['password must be 8 characters long'];
                }

                const conf_password = (req.body.new_password == req.body.password_confirmation);
                if(!conf_password){
                    user_errors.password = [`new password does not match with confirm password`];
                }

                if(Object.keys(user_errors).length > 0){
                    res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                    return;
                }
                
                if(!lower_case.test(req.body.new_password)){
                    user_errors.password = ['password must contain small alphabets'];
                }
                
                if(!upper_case.test(req.body.new_password)){
                    user_errors.password = ['password must contain capital alphabets'];
                }
                    
                if(!numeric_values.test(req.body.new_password)){
                    user_errors.password = ['password must contain numeric characters'];
                }
                        
                if(special_characters.test(req.body.new_password) == false){
                    user_errors.password = ['password must contain special characters'];
                }

                if(Object.keys(user_errors).length > 0){
                    res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                    return;
                }


                let hashed_password = await bcrypt.hash(req.body.new_password,10);
                const forgot_password_result = await Users.update(
                    {
                        password:hashed_password},
                    {
                        where: {
                            id:qResult.dataValues.user_id
                        }
                    }
                );
    
                if(!forgot_password_result){
                    user_errors.db_error = ['password could not be updated'];
                    res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                    return;
                }

                await ForgotPassword.update({
                    active:'0'
                },{
                    where:{
                        otp:code
                    }
                });
    
                res.status(200).json({'success':'true','message':'password updated'});
                return;
            }

            const {user_id, old_password, new_password, password_confirmation} = req.body;
            
            const lower_case= new RegExp('(?=.*[a-z])');
            const upper_case= new RegExp('(?=.*[A-Z])');
            const numeric_values= new RegExp('(?=.*[0-9])');
            const special_characters =  new RegExp('(?=.*[!@#\$%\^&\*])');
            const eight_characters =  new RegExp('(?=.{8,})');

            if(validator.isEmpty(old_password)){
                user_errors.old_password = ['old password is required'];
            }

            if(validator.isEmpty(new_password)){
                user_errors.new_password = ['new password is required'];
            }

            if(validator.isEmpty(password_confirmation)){
                user_errors.password_confirmation = ['password confirmation is required'];
            }

            if(new_password.length < 8){
                user_errors.password = ['password must be 8 characters long'];
            }

            if(new_password != password_confirmation){
                user_errors.password_confirmation = [`new password doesn't match with confirm password`];
            }

            if(!user_id){
                user_errors.user_id = ['user id is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }
            
            if(!lower_case.test(new_password)){
                user_errors.password = ['password must contain small alphabets'];
            }
            
            if(!upper_case.test(new_password)){
                user_errors.password = ['password must contain capital alphabets'];
            }
                
            if(!numeric_values.test(new_password)){
                user_errors.password = ['password must contain numeric characters'];
            }
                    
            if(special_characters.test(new_password) == false){
                user_errors.password = ['password must contain special characters'];
            }

            if(Object.keys(user_errors).length != 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            let result = await Users.findOne({ where: { id: user_id } });
            
            if(!result){
                user_errors.credentials = ['invalid credentials'];
                res.status(422).json({'success':'false','message':'error occured','errors':user_errors});
                return;
            }
            
            const decode_password = await bcrypt.compare(old_password,result.password);
            if(!decode_password){
                user_errors.old_password = ['Old password is wrong, please enter the correct password'];
                res.status(422).json({'success':'false','message':'error occured','errors':user_errors});
                return;
            }

            if(new_password != password_confirmation){
                user_errors.password = ['password does not match with confirm password'];
                res.status(422).json({'success':'false','message':'error occured','errors':user_errors});
                return;
            }

            let hashed_password = await bcrypt.hash(new_password,10);
            let update_password_result = await Users.update(
                {
                    password:hashed_password
                },
                {
                    where: {
                        id:user_id
                    }
                }
            );

            if(!update_password_result){
                user_errors = ['password could not be updated'];
                res.status(422).json({'success':'false','message':'error occured','errors':user_errors});
                return;
            }

            res.status(200).json({'success':'true','message':'password updated'});
            return;
        } catch (error) {
            exception_error.exception_error = [error]
            res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
            return;
        }
    }
}