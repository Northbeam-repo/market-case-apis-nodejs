import validator from 'validator';

import Stripe from 'stripe';
import { error } from 'pdf-lib';
import * as dotenv from 'dotenv';
import { Op } from 'sequelize';
dotenv.config();
import CaseNotification from '../notifications/new-case-notification.js'
import db from "../models/config.js";
const Payment = db.Payment;
const State = db.State;
const Users = db.Users;
const CaseLitigationFirmBid = db.CaseLitigationFirmBid;
const UserCase = db.UserCase;
const NotificationSetting = db.NotificationSetting;
const Notification = db.Notification;
const TimeBtwAuctionAgreement = db.TimeBtwAuctionAgreement;
const CaseActivity = db.CaseActivity;

// let stripe = new Stripe(process.env.STRIPE_PUBLIC);
// let stripe = new Stripe('pk_test_51OhGM5HdiXPraFHYmriokzInJaff793iNWo5CR6S0hBXXTa8xlpnNPWOKChJxv4PhS5gtMFtBUv93IsRsZWrJk6x00xeeNiK2U');

export default {
    createPayment: async (req,res) => {
        try {
            let stripe = null;
            const user_errors = {};
            const { case_id, user_id, case_poster_id, bid_duration_date_time, card_holder_name, country, state, amount } = req.body;
            stripe = req.body.token;
            
            if(validator.isEmpty(case_id)){
                user_errors.case_id = ['case id is required'];
            }
            
            if(validator.isEmpty(user_id)){
                user_errors.user_id = ['user id is required'];
            }

            if(validator.isEmpty(case_poster_id)){
                user_errors.case_poster_id = ['case poster id is required'];
            }

            if(validator.isEmpty(bid_duration_date_time)){
                user_errors.bid_duration_date_time = ['bid duration date is required'];
            }
            
            if(validator.isEmpty(amount)){
                user_errors.amount = ['amount is required'];
            }

            if(validator.isEmpty(card_holder_name)){
                user_errors.card_holder_name = ['card holder name is required'];
            }

            if(validator.isEmpty(country)){
                user_errors.country = ['ccountry is required'];
            }

            if(validator.isEmpty(state)){
                user_errors.state = ['state is required'];
            }
            
            // if(validator.isEmpty(zip_code)){
            //     user_errors.zip_code = ['zip code is required'];
            // }
            
            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'true','message':'error occurred','errors':user_errors});
                return;
            }
            
            // res.status(200).json({'amount':amount,'into':(amount*100)})
            
            // const token = await stripe.tokens.create({
                //     // card: {
                    //     //     number: '4242424242424242',
                    //     //     exp_month: '5',
                    //     //     exp_year: '2024',
                    //     //     cvc: '314',
                    //     // },
                    
                    //     card: {
                        //         number: number,
                        //         exp_month: exp_month,
                        //         exp_year: exp_year,
                        //         cvc: cvc,
                        //     },
                        // });
                        
                        // console.log(token);
                        // stripe = new Stripe(process.env.STRIPE_SECRET);
                    stripe = new Stripe('sk_test_51OhGM5HdiXPraFHY4Vp8FFHHncW9D9C0Ats2rGuNuXNnFiw2yekY27W8gS51Fa12NYBSZuT8sBAtDJWjm2uypdNI00mtPwtxnE');
                    let fee_amount = null;
                    fee_amount = amount;
                    const paymentIntent = await stripe.paymentIntents.create({
                        amount: (amount * 100),
                        currency: 'usd',    
                        automatic_payment_methods: {
                            enabled: true,
                        },
                        
                        receipt_email: 'payments@marketcase.com',
                        shipping: {
                            address: {
                                city: 'Dallas',
                                line1: 'line 1',
                                line2: 'line 2',
                                postal_code: '12345',
                                state: 'State'
                            },
                            name: 'Michael Jordan'
                        }
                    }
                );

                const { id } = paymentIntent;
                const payload = {
                    case_id:case_id,
                    user_id:user_id,
                    charge_date:Date.now(),
                    amount: fee_amount,
                    card_holder_name:card_holder_name,
                    country:country,
                    state_id:state,
                    // zip_code:zip_code,
                    txn_id:id
                }
            
                let payment_result = await Payment.create(payload);
                
                if(!payment_result){
                    user_errors.payment_error = ['payment counld not be saved in db']
                    res.status(422).json({'success':'true','message':'error occurred','errors':payment_error});
                    return;
                }
                
                // Case will be assigned after succesful paymentIntent
                let case_litigation_agreement_signature = null;
                case_litigation_agreement_signature = await CaseLitigationFirmBid.update({
                    status:'accept'
                },
                {
                    where: {
                        case_id:case_id,
                        user_id:user_id
                    }
                });

                await UserCase.update({
                    case_status:'accept'
                },
                {
                    where:{
                        id:case_id
                    }
                });

                let check_notification_settings = await NotificationSetting.findOne({
                    where:{
                        notifiable_id:case_poster_id
                    }
                });
                
                if(check_notification_settings.contract_signing_notification == 1){

                    let case_data = {
                        'title': `You've received a Contract Signing Notification`,
                        'details': `The Contract has Signed and payment has also been made`,
                        'link': `case-detail/${case_id}`
                    }
    
                    let payload = {
                        'notifiable_id':case_poster_id,
                        'data':JSON.stringify(case_data),
                        'type':'contract_signing_notification'
                    }
    
                    await Notification.create(payload);
                }

                await CaseActivity.create({
                    activity_date:Date.now(),
                    activity_details:'You have acquired funding',
                    case_id:case_id,
                    user_id:user_id,
                    activity_type:'update_case_status'
                });

                await TimeBtwAuctionAgreement.create({
                    from_time:bid_duration_date_time,
                    to_time:Date.now(),
                    case_id:case_id,
                    plaintiff_id:case_poster_id,
                    user_id:user_id
                });

                // CaseNotification.caseAssignNotification(req,res);

                res.status(200).json({'success':'true','transaction_id':id,'message':'payment made successfully'});
                return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    listPayments: async (req,res) => {
        try {
            let user_errors = {};
            let payments = null;
            let response = null;

            if(validator.isEmpty(req.body.offset)){
                user_errors.offset = ['offset is required for pagination'];
            }
            
            if(validator.isEmpty(req.body.limit)){
                user_errors.limit = ['limit is required for pagination'];
            }

            if(!req.body.hasOwnProperty('search_key')){
                user_errors.limit = ['search key is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'true','message':'error occurred','errors':user_errors});
                return;
            }

            const offset1 = parseInt(req.body.offset);
            const limit = parseInt(req.body.limit);
            let where_clause = {};
            where_clause = {
                title:{
                    [Op.like]:`%${req.body.search_key}%`
                }
            }
            
            const page_no = 0;
            const no_of_records_per_page = req.body.limit;
            const offset = (page_no-1) * no_of_records_per_page; 

            if(req.body.search_key.length >= 1){
                payments = await Payment.findAll({
                    include:[
                        {
                            model:Users
                        },
                        {
                            model:UserCase,
                            where:where_clause
                        },
                        {
                            model:State
                        }
                    ],
                    offset:offset1,
                    limit:limit
                });
                response = await Payment.count({
                    include:[{
                        model:UserCase,
                        where:where_clause
                    }]
                });

            }else{
                payments = await Payment.findAll({
                    include:[
                        {
                            model:Users
                        },
                        {
                            model:UserCase
                        },
                        {
                            model:State
                        }
                    ],
                    offset:offset1,
                    limit:limit
                });
                response = await Payment.count({});
            }

            

            const total_pages = Math.ceil(response / no_of_records_per_page);

            res.status(200).json({'success':'true','data':payments,'total_pages':total_pages});
            return;
            
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    listStripePayments: async (req,res) => {
        let stripe = null;
        stripe = new Stripe('sk_test_51OhGM5HdiXPraFHY4Vp8FFHHncW9D9C0Ats2rGuNuXNnFiw2yekY27W8gS51Fa12NYBSZuT8sBAtDJWjm2uypdNI00mtPwtxnE');
        const charges = await stripe.charges.list({
            limit: 3,
        });

        res.status(200).json(charges);
    }
}
