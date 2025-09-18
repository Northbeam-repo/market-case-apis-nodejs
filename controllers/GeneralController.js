import validator from 'validator';
import db from '../models/config.js';
import mailer from '../utils/mailer.js';
import { Sequelize } from 'sequelize';
import ejs from 'ejs';
import path from 'path';

const Contact = db.Contact;
const Subscribe = db.Subscribe;
const State = db.State;
const CompoundType = db.CompoundType;
const Users = db.Users;
const DailyActiveUser = db.DailyActiveUser;
const Category = db.Category;
const sequelize = db.sequelize;
const __dirname = new URL('.', import.meta.url).pathname;
const dir_path = 'public/';

export default {
    
    addContactUs: async (req,res) => {
        const user_errors = {};
        try {
            const {name, email, phone_no, message} = req.body;
            const numeric_values= new RegExp('(?=.*[0-9])');
            const special_characters =  new RegExp('(?=.*[!@#+\$%\^&\*])');

            if(validator.isEmpty(name)){
                user_errors.name = ['name is required'];
            }

            if(name.length > 100){
                user_errors.name = ['name length should not exceed 100 characters'];
            }

            if(validator.isEmpty(email)){
                user_errors.email = ['email is required'];
            }

            if(!validator.isEmail(email)){
                user_errors.email = ['email must be a valid email address'];
            }

            if(validator.isEmpty(message)){
                user_errors.message = ['message is required'];
            }

            if(!validator.isEmpty(phone_no)){
                if(phone_no.length > 12){
                    user_errors.phone_no = ['phone number must not greater than 12 digits'];
                }

                if(!special_characters.test(phone_no)){
                    user_errors.phone_no = ['phone number must contain + sign'];
                }
                
                if(!numeric_values.test(phone_no)){
                    user_errors.phone_no = ['phone number must contain numeric values'];
                }

            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'status':'false','message':'error occurred','errors':user_errors});
                return;
            }

            let contact_payload = {
                name: name,
                email: email,
                phone_no: phone_no,
                message: message
            }

            const contact_result = await Contact.create(contact_payload);
            if(!contact_result){
                user_errors.db_error = ['contact information can not be added'];
                res.status(500).json({'status':'false','message':'error occurred','errors':user_errors});
                return;
            }

            const sendMailToMarketCase = {
                from: `Contact Us <${email}>`,
                to: 'dev.ali.artech@gmail.com',
                subject: 'Contact Us',
                html: `<h1>Contact Us</h1>
                <p>A visitor with name </p>${name} requested to contact
                <br /><br />
                <h3>MarketCase</h3>`
            };

            const market_case_email = 'dev.ali.artech@gmail.com';
            const sendMailToVisitor = {
                from: `MarketCase <${market_case_email}>`,
                to: email,
                subject: 'MarketCase',
                html: `<h1>Welcome</h1>
                <p>Thank you for visiting our portal, our representative will contact you soon.</p>
                <br /><br />
                <h3>MarketCase</h3>`
            };

            await mailer(res,'dev.ali.artech@gmail.com',sendMailToMarketCase);
            await mailer(res,email,sendMailToVisitor);

            res.status(201).json({'success':'true','message':'information added'});
            return;

        } catch (error) {
            user_errors.email = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':user_errors});
            return;
        }
    },

    subscribe: async (req,res) => {
        let user_errors = {};
        try {    
            const {email} = req.body;
            
            if(validator.isEmpty(email)){
                user_errors.email = ['email is required'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            let subscribe_result = await Subscribe.create({
                email:email
            });

            if(!subscribe_result){
                user_errors.db_error = ['could not subscribe'];
                res.status(500).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            // const sendMailToMarketCase = {
            //     from: `Subscribe <${email}>`,
            //     to: 'dev.ali.artech@gmail.com',
            //     subject: 'Subscribe',
            //     html: `<h1>Subscribed</h1>
            //     <p>A visitor with has subscribed at MarketCase
            //     <br /><br />
            //     <h3>MarketCase</h3>`
            // };

            // const market_case_email = 'dev.ali.artech@gmail.com';
            // const sendMailToVisitor = {
            //     from: `MarketCase <${market_case_email}>`,
            //     to: email,
            //     subject: 'Suscribed at MarketCase',
            //     html: `<h1>Welcome</h1>
            //     <p>Thank you for subscribing at our portal</p>
            //     <br /><br />
            //     <h3>MarketCase</h3>`
            // };
            
            // await mailer(res,'dev.ali.artech@gmail.com',sendMailToMarketCase);
            // await mailer(res,email,sendMailToVisitor);

            let mailOptions = null;
            ejs.renderFile(path.join(__dirname, '../public/views/templates/subscribe.ejs'), {}, (err,data) => {
                
                const market_case_email = 'no-reply@domain.com';
                mailOptions = {
                    from: `MarketCase <${market_case_email}>`,
                    to: email,
                    subject: 'Subscribe',
                    html: data
                };
                
            })


            // await mailer(res,'dev.ali.artech@gmail.com',mailOptions);
            await mailer(res,email,mailOptions);

            res.status(201).json({'success':'true','message':'you have successfully subscribed'});
            return;

        } catch (error) {
            if(error.errors){
                user_errors.email = [error.errors[0].message];
                res.status(422).json({'success':'false','message':'exception error','errors':user_errors});
                return;
            }else{
                user_errors.email = [error.message];
                res.status(422).json({'success':'false','message':'exception error','errors':user_errors});
                return;
            }
        }
    },

    listStates: async (req,res) => {
        await State.findAll().then((response)=>{
            res.status(200).json({'success':'true','data':response});
            return;
        }).catch((error)=>{
            let user_errors = {};
            user_errors.exception_error = [error.message]
            res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
        });
    },

    listCompoundTypes : async (req,res) => {
        await CompoundType.findAll({}).then((response)=>{
            res.status(200).json({'success':'true','data':response});
            return;
        }).catch((error) => {
            let exception_error = {};
            exception_error.exception_error = [error.message]
            res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
            return;
        });
    },
}