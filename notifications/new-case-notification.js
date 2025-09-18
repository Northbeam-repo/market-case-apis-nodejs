import { Op } from 'sequelize';
import notificationMailer from '../utils/notification-mailer.js';
import mailer from '../utils/mailer.js';
import db from '../models/config.js'
import * as dotenv from 'dotenv'
import ejs from 'ejs';
import path from 'path';

import cron from 'node-cron';

const dir_path = 'public/';
const __dirname = new URL('.', import.meta.url).pathname;
dotenv.config();

const Users = db.Users;
const UserCase = db.UserCase;
const CaseFaq = db.CaseFaq;
const Notification = db.Notification;
const NotificationSetting = db.NotificationSetting;
const CaseLitigationFirmBid = db.CaseLitigationFirmBid;
const CaseFavourite = db.CaseFavourite;
const LawyerAssignedCase = db.LawyerAssignedCase;

export default {
    sendNewCaseNotification: async (req,res) => {
        try {
            
            let check_agreement_signature = await UserCase.findOne({
                where:{
                    id:req,
                    mc_agreement_signature:{
                        [Op.not]: null
                    }
                }
            });
            
            if(check_agreement_signature){
                let get_email_addresses = await Users.findAll({
                    where:{
                        user_type: 'litigation_firm'
                    }
                });
                
                let cnt = 0;
                for(let item of get_email_addresses){
                    
                    let case_data = {
                        'title': check_agreement_signature.dataValues.title,
                        'details': check_agreement_signature.dataValues.details,
                        // 'link': `http://localhost:3000/list-single-case-detailed/${check_agreement_signature.id}`
                        'link': `list-single-case-detailed/${check_agreement_signature.id}`
                    }
                    let payload = {
                        'notifiable_id':get_email_addresses[cnt].dataValues.id,
                        'data':JSON.stringify(case_data),
                        'type':'new_case_register'
                    }
        
                    await Notification.create(payload)
                    cnt++
                    
                    // let mailOptions = null;
                    // let case_id = req
                    
                    // ejs.renderFile(path.join(__dirname, '../public/views/templates/new-case-registeration.ejs'), {case_id}, (err,data) => {
                    //     if (err) throw err;
                    //     const market_case_email = 'no-reply@domain.com';
                    //     mailOptions = {
                    //         from: `MarketCase <${market_case_email}>`,
                    //         to: item.email,
                    //         subject: 'New Case Registeration',
                    //         html: data
                    //     };
                        
                    // })
                    // console.log(mailOptions);
                    // return;
                    // let email_addr = item.email;
                    // await mailer(res,email_addr,mailOptions);
                    // await notificationMailer(res,mailOptions);


                }
            }

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    sendNewBidNotification: async (req,res) => {
        
        try {
            
            let check_agreement_signature = await UserCase.findOne({
                where:{
                    id:req,
                    mc_agreement_signature:{
                        [Op.not]: null
                    }
                }
            });
            
            if(check_agreement_signature){
                
                let get_email_addresses = await Users.findAll({
                    where:{
                        user_type: 'litigation_firm'
                    }
                });
    
                let cnt = 0;
                for(let item of get_email_addresses){

                    let sender_email = 'no-reply@marketcase.com';
                    const mailOptions = {
                        from: `MarketCase <${sender_email}>`,
                        to: item.email,
                        subject: 'New Bid Notification',
                        html: `
                        <h3>New Bid Registered</h3>
                        
                        <p>You're being informed that a new case has been registered at <a href="http://${process.env.HOST}:${process.env.PORT}/">MarketCase</a>, 
                        please do follow the <a href="http://${process.env.HOST}:${process.env.PORT}/api/lf/list-single-case-detailed/${check_agreement_signature.id}">Link</a>
                        to reach details</p>
                        
                        <br /><br />
                        
                        <h3>MarketCase</h3>`
                    }

                    let case_data = {
                        'title': check_agreement_signature.dataValues.title,
                        'details': check_agreement_signature.dataValues.details,
                        // 'link': `http://localhost:3000/list-single-case-detailed/${check_agreement_signature.id}`
                        'link': `list-single-case-detailed/${check_agreement_signature.id}`
                    }
                    let payload = {
                        'notifiable_id':get_email_addresses[cnt].dataValues.id,
                        'data':JSON.stringify(case_data),
                        'type':'new_case_register'
                    }

                    await Notification.create(payload)
                    await notificationMailer(res,mailOptions);
                    cnt++
                }
            }

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    caseAssignNotification: async (req,res) => {
        try {
            let get_email_addresses = await Users.findAll({
                where:{
                    user_type: 'litigation_firm'
                }
            });

            let cnt = 0;
            for(let item of get_email_addresses){

                let sender_email = 'no-reply@marketcase.com';
                const mailOptions = {
                    from: `MarketCase <${sender_email}>`,
                    to: item.email,
                    subject: 'Case Assignment Notification',
                    html: `
                    <h3>Case Assigned</h3>
                    
                    <p>You're being informed that a case has been assign to [Litigation Firm Name Here], 
                    they're now in an agreement</p>
                    
                    <br /><br />
                    
                    <h3>MarketCase</h3>`
                }

                let case_data = {
                    'title': check_agreement_signature.dataValues.title,
                    'details': check_agreement_signature.dataValues.details,
                    // 'link': 'http://localhost:3000/list-single-case-detailed0/${check_agreement_signature.id}'
                    'link': `list-single-case-detailed/${check_agreement_signature.id}`
                }
                
                let payload = {
                    'notifiable_id':get_email_addresses[cnt].dataValues.id,
                    'data':JSON.stringify(case_data),
                    'type':'contract_signing_notification'
                }

                await Notification.create(payload)
                await notificationMailer(res,mailOptions);
                cnt++
                
            }
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    newFAQNotification: async (req,res) => {
        try {

            // New Question Notification on which LF bid
            // let get_lf_details = await Users.findAll({
            //     where:{
            //         user_type:'litigation_firm'
            //     }
            // });
            
            // if(get_lf_details){
            //     for(let lf_obj of get_lf_details){
            //         let check_lf_bids = null;
            //         check_lf_bids = await CaseLitigationFirmBid.findAll({
            //             where:{
            //                 user_id:lf_obj.id
            //             }
            //         });

                    
            //         if(check_lf_bids){
            //             for(let lf_bid_obj of check_lf_bids){
                            
            //                 let check_lf_bid_notification = null;
            //                 check_lf_bid_notification = await NotificationSetting.findOne({
            //                     where:{
            //                         notifiable_id:lf_bid_obj.user_id,
            //                         new_question_bid_notification:'1'
            //                     }
            //                 });
                            
            //                 let req_obj_lf = {
            //                     'notifiable_id':lf_bid_obj.user_id,
            //                     'case_id':req.case_id
            //                 }
                            
            //                 if(check_lf_bid_notification){
            //                     let faq_data = {
            //                         'title': 'new_question_bid_notification',
            //                         'details': 'A new Question has been added in Case FAQ on which you bid',
            //                         'link': `list-single-case-detailed/${req.case_id}`
            //                     }
                                
            //                     let payload = {
            //                         'notifiable_id':req_obj_lf.notifiable_id,
            //                         'data':JSON.stringify(faq_data),
            //                         'type':'new_question_bid_notification'
            //                     }
                    
            //                     await Notification.create(payload)
            //                 }
            //             }
            //         }
            //     }
            // }


            let check_lf_bids = null;
            check_lf_bids = await CaseLitigationFirmBid.findAll({
                where:{
                    case_id:req.case_id,
                    [Op.not]:[
                        {user_id:req.logged_in_user}
                    ]
                }
            });

            console.log('asfsadfsa');
            
            if(check_lf_bids){
                for(let lf_bid_obj of check_lf_bids){
                    
                    let check_lf_bid_notification = null;
                    check_lf_bid_notification = await NotificationSetting.findOne({
                        where:{
                            notifiable_id:lf_bid_obj.user_id,
                            new_question_bid_notification:'1'
                        }
                    });
                    
                    let req_obj_lf = {
                        'notifiable_id':lf_bid_obj.user_id,
                        'case_id':req.case_id
                    }
                    
                    if(check_lf_bid_notification){
                        let faq_data = {
                            'title': 'new_question_bid_notification',
                            'details': 'A new Question has been added in Case FAQ on which you bid',
                            'link': `list-single-case-detailed/${req.case_id}`
                        }
                        
                        let payload = {
                            'notifiable_id':req_obj_lf.notifiable_id,
                            'data':JSON.stringify(faq_data),
                            'type':'new_question_bid_notification'
                        }
            
                        await Notification.create(payload)
                    }
                }
            }
            // End New Question Notification on which LF bid

            // New New Question Notification on which LF made Favorite
            // let get_lf_favdetails = await Users.findAll({
            //     where:{
            //         user_type:'litigation_firm'
            //     }
            // });
            
            // if(get_lf_favdetails){
            //     for(let lf_obj of get_lf_favdetails){
            //         let check_lf_fav_case = null;
            //         check_lf_fav_case = await CaseFavourite.findAll({
            //             where:{
            //                 user_id:lf_obj.id
            //             }
            //         });

                    
            //         if(check_lf_fav_case){
            //             for(let lf_bid_obj of check_lf_fav_case){
                            
            //                 let check_lf_fav_notification = null;
            //                 check_lf_fav_notification = await NotificationSetting.findOne({
            //                     where:{
            //                         notifiable_id:lf_bid_obj.user_id,
            //                         new_question_favorite_notification:'1'
            //                     }
            //                 });
                            
            //                 let req_obj_lf = {
            //                     'notifiable_id':lf_bid_obj.user_id,
            //                     'case_id':req.case_id
            //                 }
                            
            //                 if(check_lf_fav_notification){
            //                     let faq_data = {
            //                         'title': 'new_question_favorite_notification',
            //                         'details': 'A new Question has been added in Case FAQ on which you made Favorite',
            //                         'link': `list-single-case-detailed/${req.case_id}`
            //                     }
                                
            //                     let payload = {
            //                         'notifiable_id':req_obj_lf.notifiable_id,
            //                         'data':JSON.stringify(faq_data),
            //                         'type':'new_question_favorite_notification'
            //                     }
                    
            //                     await Notification.create(payload)
            //                 }
            //             }
            //         }
            //     }
            // }


            // let get_lf_favdetails = await Users.findAll({
            //     where:{
            //         user_type:'litigation_firm'
            //     }
            // });
            
            // if(get_lf_favdetails){
            //     for(let lf_obj of get_lf_favdetails){
                    let check_lf_fav_case = null;
                    check_lf_fav_case = await CaseFavourite.findAll({
                        where:{
                            case_id:req.case_id,
                            [Op.not]:[
                                {user_id:req.logged_in_user}
                            ]
                        }
                    });
                    
                    
                    if(check_lf_fav_case){
                        for(let lf_bid_obj of check_lf_fav_case){
                            
                            let check_lf_fav_notification = null;
                            check_lf_fav_notification = await NotificationSetting.findOne({
                                where:{
                                    notifiable_id:lf_bid_obj.user_id,
                                    new_question_favorite_notification:'1'
                                }
                            });
                            
                            let req_obj_lf = {
                                'notifiable_id':lf_bid_obj.user_id,
                                'case_id':req.case_id
                            }
                            
                            if(check_lf_fav_notification){
                                let faq_data = {
                                    'title': 'new_question_favorite_notification',
                                    'details': 'A new Question has been added in Case FAQ on which you made Favorite',
                                    'link': `list-single-case-detailed/${req.case_id}`
                                }
                                
                                let payload = {
                                    'notifiable_id':req_obj_lf.notifiable_id,
                                    'data':JSON.stringify(faq_data),
                                    'type':'new_question_favorite_notification'
                                }
                    
                                await Notification.create(payload)
                            }
                        }
                    }
            //     }
            // }
            // End New Question Notification on which LF made Favorite


            // let faq_data = {
            //     'title': 'new_question_notification',
            //     'details': 'A new Question has been added in Case FAQ',
            //     'link': `list-single-case-detailed/${req.case_id}`
            // }
            
            // let payload = {
            //     'notifiable_id':req.notifiable_id,
            //     'data':JSON.stringify(faq_data),
            //     'type':'new_question_notification'
            // }

            // await Notification.create(payload)


            let check_case_plaintiff = null;
            check_case_plaintiff = await UserCase.findOne({
                where:{
                    id:req.case_id,
                }
            });
            
            
            
            if(check_case_plaintiff){
                let check_lf_fav_notification = null;
                check_lf_fav_notification = await NotificationSetting.findOne({
                    where:{
                        notifiable_id:check_case_plaintiff.dataValues.case_poster_id,
                        new_question_notification:'1'
                    }
                });
                
                // let req_obj_lf = {
                //     'notifiable_id':check_case_plaintiff.dataValues.case_poster_id,
                //     'case_id':req.case_id
                // }
                
                if(check_lf_fav_notification){
                    let faq_data = {
                        'title': 'new_question_notification',
                        'details': 'A new Question has been added in Case FAQ on which you made Favorite',
                        'link': `list-single-case-detailed/${req.case_id}`
                    }
                    
                    let payload = {
                        'notifiable_id':check_case_plaintiff.dataValues.case_poster_id,
                        'data':JSON.stringify(faq_data),
                        'type':'new_question_notification'
                    }
        
                    await Notification.create(payload)
                }
            }




            let check_case_lawyer = null;
            check_case_lawyer = await LawyerAssignedCase.findOne({
                where:{
                    case_id:req.case_id,
                }
            });
            
            
            
            if(check_case_lawyer){
                let check_lf_fav_notification = null;
                check_lf_fav_notification = await NotificationSetting.findOne({
                    where:{
                        notifiable_id:check_case_lawyer.dataValues.lawyer_id,
                        new_question_notification:'1'
                    }
                });
                
                if(check_lf_fav_notification){
                    let faq_data = {
                        'title': 'new_question_notification',
                        'details': 'A new Question has been added in Case FAQ on which you made Favorite',
                        'link': `list-single-case-detailed/${req.case_id}`
                    }
                    
                    let payload = {
                        'notifiable_id':check_case_lawyer.dataValues.lawyer_id,
                        'data':JSON.stringify(faq_data),
                        'type':'new_question_notification'
                    }
        
                    await Notification.create(payload)
                }
            }

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    newCaeActivityEvent: async (req,res) => {
        try {
            // New New Question Notification on which LF made Favorite
            let get_user_details = await CaseLitigationFirmBid.findOne({
                where:{
                    case_id:req.case_id,
                    status:'accept'
                }
            });
            
            if(get_user_details){
                
                // Sending Notification to Case's LF
                let check_lf_user_notification = null;
                check_lf_user_notification = await NotificationSetting.findOne({
                    where:{
                        notifiable_id:get_user_details.dataValues.user_id,
                        case_activity_event_notification:'1'
                    }
                });
                
                if(check_lf_user_notification){
                    let case_event_data = {
                        'title': 'case_activity_event_notification',
                        'details': 'New Event has been added in Case activity',
                        'link': `${req.case_id}`
                    }
                    
                    let payload = {
                        'notifiable_id':get_user_details.dataValues.user_id,
                        'data':JSON.stringify(case_event_data),
                        'type':'case_activity_event_notification'
                    }
        
                    await Notification.create(payload)
                }

                // Sending Notification to Case's Plaintiff
                let check_plaintiff_user_notification = null;
                check_plaintiff_user_notification = await NotificationSetting.findOne({
                    where:{
                        notifiable_id:get_user_details.dataValues.user_id,
                        case_activity_event_notification:'1'
                    }
                });
                
                if(check_plaintiff_user_notification){
                    let case_event_data = {
                        'title': 'case_activity_event_notification',
                        'details': 'New Event has been added in Case activity',
                        'link': `${req.case_id}`
                    }
                    
                    let payload = {
                        'notifiable_id':get_user_details.dataValues.plaintiff_id,
                        'data':JSON.stringify(case_event_data),
                        'type':'case_activity_event_notification'
                    }
        
                    await Notification.create(payload)
                }
            }
            // End New Question Notification on which LF made Favorite
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    newCaeActivityStatusUpdate: async (req,res) => {
        try {


            // New New Question Notification on which LF made Favorite
            let get_user_details = await CaseLitigationFirmBid.findOne({
                where:{
                    case_id:req.case_id,
                    status:'accept'
                }
            });
            
            if(get_user_details){
                
                // Sending Notification to Case's LF
                let check_lf_user_notification = null;
                check_lf_user_notification = await NotificationSetting.findOne({
                    where:{
                        notifiable_id:get_user_details.dataValues.user_id,
                        case_activity_status_update_notification:'1'
                    }
                });
                
                if(check_lf_user_notification){
                    let case_event_data = {
                        'title': 'case_activity_status_update_notification',
                        'details': 'New Status Update has been added in Case activity',
                        'link': `${req.case_id}`
                    }
                    
                    let payload = {
                        'notifiable_id':get_user_details.dataValues.user_id,
                        'data':JSON.stringify(case_event_data),
                        'type':'case_activity_status_update_notification'
                    }
        
                    await Notification.create(payload)
                }

                // Sending Notification to Case's Plaintiff
                let check_plaintiff_user_notification = null;
                check_plaintiff_user_notification = await NotificationSetting.findOne({
                    where:{
                        notifiable_id:get_user_details.dataValues.user_id,
                        case_activity_status_update_notification:'1'
                    }
                });
                
                if(check_plaintiff_user_notification){
                    let case_event_data = {
                        'title': 'case_activity_status_update_notification',
                        'details': 'New  Status Update has been added in Case activity',
                        'link': `${req.case_id}`
                    }
                    
                    let payload = {
                        'notifiable_id':get_user_details.dataValues.plaintiff_id,
                        'data':JSON.stringify(case_event_data),
                        'type':'case_activity_status_update_notification'
                    }
        
                    await Notification.create(payload)
                }
            }
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    CaseDocumentNotification: async (req,res) => {
        try {

            // New New Question Notification on which LF made Favorite
            let get_user_details = await CaseLitigationFirmBid.findOne({
                where:{
                    case_id:req,
                    status:'accept'
                }
            });
            
            if(get_user_details){
                
                // Sending Notification to Case's LF
                let check_lf_user_notification = null;
                check_lf_user_notification = await NotificationSetting.findOne({
                    where:{
                        notifiable_id:get_user_details.dataValues.user_id,
                        new_document_notification:'1'
                    }
                });
                
                if(check_lf_user_notification){
                    let case_event_data = {
                        'title': 'new_document_notification',
                        'details': 'New Document has been uploaded in Case Activity',
                        'link': `${req.case_id}`
                    }
                    
                    let payload = {
                        'notifiable_id':get_user_details.dataValues.user_id,
                        'data':JSON.stringify(case_event_data),
                        'type':'new_document_notification'
                    }
        
                    await Notification.create(payload)
                }
            }
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    sendCaseDeletionNotification: async (req,res) => {
        try {

            // Case Removal Notification on which LF made Bid
            let get_bid_user_details = await CaseLitigationFirmBid.findAll({
                where:{
                    case_id:req
                }
            });
            
            if(get_bid_user_details){
                for(let bid_user of get_bid_user_details){

                
                    // Sending Notification to Case's LF
                    let check_lf_user_notification = null;
                    check_lf_user_notification = await NotificationSetting.findOne({
                        where:{
                            notifiable_id:bid_user.user_id,
                            case_removal_notification:'1'
                        }
                    });
                    
                    if(check_lf_user_notification){
                        let case_removal_data = {
                            'title': 'case_removal_notification',
                            'details': 'The Case which you bid on has been removed',
                            'link': `${req}`
                        }
                        
                        let payload = {
                            'notifiable_id':bid_user.user_id,
                            'data':JSON.stringify(case_removal_data),
                            'type':'case_removal_notification'
                        }
            
                        await Notification.create(payload)
                    }
                }
            }

            // Case Removal Notification on which LF made Favorite
            let get_fav_user_details = await CaseFavourite.findAll({
                where:{
                    case_id:req
                }
            });
            
            if(get_fav_user_details){
                for(let fav_user of get_fav_user_details){

                    let check_lf_user_notification = null;
                    check_lf_user_notification = await NotificationSetting.findOne({
                        where:{
                            notifiable_id:fav_user.user_id,
                            case_removal_notification:'1'
                        }
                    });
                    
                    if(check_lf_user_notification){
                        let case_removal_data = {
                            'title': 'case_removal_notification',
                            'details': 'The Case which you Marked as favorite has been removed',
                            'link': `${req}`
                        }
                        
                        let payload = {
                            'notifiable_id':fav_user.user_id,
                            'data':JSON.stringify(case_removal_data),
                            'type':'case_removal_notification'
                        }
            
                        await Notification.create(payload)
                    }
                }
            }

            // Case Removal Notification for Plaintiff
            let get_case_user_details = await UserCase.findOne({
                where:{
                    id:req
                }
            });
        
            if(get_case_user_details){
                
                // Sending Notification to Case's Plaintiff
                let check_plaintiff_user_notification = null;
                check_plaintiff_user_notification = await NotificationSetting.findOne({
                    where:{
                        notifiable_id:get_case_user_details.dataValues.case_poster_id,
                        case_removal_notification:'1'
                    }
                });

                if(check_plaintiff_user_notification){
                    let case_removal_data = {
                        'title': 'case_removal_notification',
                        'details': 'The Case which you Posted on portal has been removed',
                        'link': `${req}`
                    }
                    
                    let payload = {
                        'notifiable_id':get_case_user_details.dataValues.case_poster_id,
                        'data':JSON.stringify(case_removal_data),
                        'type':'case_removal_notification'
                    }
        
                    await Notification.create(payload)
                }
                
            }
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    bidWindowClosure: async (req,res) => {
        try {
            
            let check_plaintiff_user_notification = null;
            let case_id = null;
            let user_id = null;
            let bid_window_closure = null;
            let payload = null;
            let lf_bid_on_case = null;
            
            cron.schedule(`* * * * * *`, async function() {
                // console.log(Date.now() + 3600);
                let check_biding_time = await UserCase.findAll({
                    where:{
                        // bid_duration_date:{
                        //     // [Op.gte]:Date.now()
                        //     [Op.lte]:(Date.now()-1)
                        // },
                        bid_duration_date:Date.now(),
                        bid_period_close:'0'
                    }
                });
                
                
                if(check_biding_time){
                    console.log(check_biding_time);
                    for(let check_all_cases of check_biding_time){
                        if(check_all_cases.bid_period_close == '0'){
                            case_id = check_all_cases.id
                            user_id = check_all_cases.user_id
                            
                            check_plaintiff_user_notification = await NotificationSetting.findAll({
                                where:{
                                    bid_window_closure:'1'
                                }
                            });
                            
                            if(check_plaintiff_user_notification){
                                for(let check_notification of check_plaintiff_user_notification){
                                    lf_bid_on_case = await CaseLitigationFirmBid.findAll({
                                        where:{
                                            user_id:check_notification.notifiable_id,
                                            case_id:case_id
                                        }
                                    })

                                    for(let check_notify_lf of lf_bid_on_case){

                                        bid_window_closure = {
                                            'title': 'bid_window_closure',
                                            'details': `The case that you'd bid on has been closed`,
                                            'link': `list-single-case-detailed/${case_id}`
                                        }
                                            
                                        payload = {
                                            'notifiable_id':check_notify_lf.user_id,
                                            'data':JSON.stringify(bid_window_closure),
                                            'type':'bid_window_closure'
                                        }
                                        await Notification.create(payload)
                                        await UserCase.update({
                                            bid_period_close:'1' 
                                        },{
                                            where:{
                                                id:case_id
                                            }
                                        })
                                    }
                                }
                            }

                        }
                    }
                }
            });

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    bidWindowClosureWithSpecificHours: async (req,res) => {
        try {
            
            let check_plaintiff_user_notification = null;
            let case_id = null;
            let user_id = null;
            let periodic_bid_window_closed = null;
            let payload = null;
            let lf_bid_on_case = null;
            
            cron.schedule(`* * * * * *`, async function() {
                
                // 12 Hours
                let check_biding_time_12_hours = await UserCase.findAll({
                    where:{
                        // bid_duration_date:{
                        //     // [Op.gte]:Date.now()
                        //     [Op.lte]:(Date.now()-43200) // checking remaining 12 hours
                        // },
                        bid_duration_date:(Date.now()-43200),
                        bid_period_close_12_hours:'0'
                    }
                });
                
                
                if(check_biding_time_12_hours){
                    console.log(check_biding_time_12_hours);
                    for(let check_all_cases of check_biding_time_12_hours){
                        if(check_all_cases.bid_period_close_12_hours == '0'){
                            case_id = check_all_cases.id
                            user_id = check_all_cases.user_id
                            
                            check_plaintiff_user_notification = await NotificationSetting.findAll({
                                where:{
                                    periodic_bid_window_closed:'1'
                                }
                            });
                            
                            if(check_plaintiff_user_notification){
                                for(let check_notification of check_plaintiff_user_notification){
                                    lf_bid_on_case = await CaseLitigationFirmBid.findAll({
                                        where:{
                                            user_id:check_notification.notifiable_id,
                                            case_id:case_id
                                        }
                                    })

                                    for(let check_notify_lf of lf_bid_on_case){

                                        periodic_bid_window_closed = {
                                            'title': 'periodic_bid_window_closed',
                                            'details': `The case that you'd bid on has 12 hours left`,
                                            'link': `list-single-case-detailed/${case_id}`
                                        }
                                            
                                        payload = {
                                            'notifiable_id':check_notify_lf.user_id,
                                            'data':JSON.stringify(periodic_bid_window_closed),
                                            'type':'periodic_bid_window_closed'
                                        }
                                        await Notification.create(payload)
                                        await UserCase.update({
                                            bid_period_close_12_hours:'1' 
                                        },{
                                            where:{
                                                id:case_id
                                            }
                                        })
                                    }
                                }
                            }

                        }
                    }
                } // 12 hours


                // 24 Hours
                let check_biding_time_24_hours = await UserCase.findAll({
                    where:{
                        // bid_duration_date:{
                        //     // [Op.gte]:Date.now()
                        //     [Op.lte]:(Date.now()-86400) // checking remaining 12 hours
                        // },
                        bid_duration_date:(Date.now()-86400),
                        bid_period_close_24_hours:'0'
                    }
                });
                
                
                if(check_biding_time_24_hours){
                    console.log(check_biding_time_24_hours);
                    for(let check_all_cases of check_biding_time_24_hours){
                        if(check_all_cases.bid_period_close_24_hours == '0'){
                            case_id = check_all_cases.id
                            user_id = check_all_cases.user_id
                            
                            check_plaintiff_user_notification = await NotificationSetting.findAll({
                                where:{
                                    periodic_bid_window_closed:'1'
                                }
                            });
                            
                            if(check_plaintiff_user_notification){
                                for(let check_notification of check_plaintiff_user_notification){
                                    lf_bid_on_case = await CaseLitigationFirmBid.findAll({
                                        where:{
                                            user_id:check_notification.notifiable_id,
                                            case_id:case_id
                                        }
                                    })

                                    for(let check_notify_lf of lf_bid_on_case){

                                        periodic_bid_window_closed = {
                                            'title': 'periodic_bid_window_closed',
                                            'details': `The case that you'd bid on has 24 hours left`,
                                            'link': `list-single-case-detailed/${case_id}`
                                        }
                                            
                                        payload = {
                                            'notifiable_id':check_notify_lf.user_id,
                                            'data':JSON.stringify(periodic_bid_window_closed),
                                            'type':'periodic_bid_window_closed'
                                        }
                                        await Notification.create(payload)
                                        await UserCase.update({
                                            bid_period_close_24_hours:'1' 
                                        },{
                                            where:{
                                                id:case_id
                                            }
                                        })
                                    }
                                }
                            }

                        }
                    }
                } // 24 hours

                // 48 Hours
                let check_biding_time_48_hours = await UserCase.findAll({
                    where:{
                        // bid_duration_date:{
                        //     // [Op.gte]:Date.now()
                        //     [Op.lte]:(Date.now()-172800) // checking remaining 12 hours
                        // },
                        bid_duration_date:(Date.now()-172800),
                        bid_period_close_48_hours:'0'
                    }
                });
                
                
                if(check_biding_time_48_hours){
                    console.log(check_biding_time_48_hours);
                    for(let check_all_cases of check_biding_time_48_hours){
                        if(check_all_cases.bid_period_close_48_hours == '0'){
                            case_id = check_all_cases.id
                            user_id = check_all_cases.user_id
                            
                            check_plaintiff_user_notification = await NotificationSetting.findAll({
                                where:{
                                    periodic_bid_window_closed:'1'
                                }
                            });
                            
                            if(check_plaintiff_user_notification){
                                for(let check_notification of check_plaintiff_user_notification){
                                    lf_bid_on_case = await CaseLitigationFirmBid.findAll({
                                        where:{
                                            user_id:check_notification.notifiable_id,
                                            case_id:case_id
                                        }
                                    })

                                    for(let check_notify_lf of lf_bid_on_case){

                                        periodic_bid_window_closed = {
                                            'title': 'periodic_bid_window_closed',
                                            'details': `The case that you'd bid on has 48 hours left`,
                                            'link': `list-single-case-detailed/${case_id}`
                                        }
                                            
                                        payload = {
                                            'notifiable_id':check_notify_lf.user_id,
                                            'data':JSON.stringify(periodic_bid_window_closed),
                                            'type':'periodic_bid_window_closed'
                                        }
                                        await Notification.create(payload)
                                        await UserCase.update({
                                            bid_period_close_48_hours:'1' 
                                        },{
                                            where:{
                                                id:case_id
                                            }
                                        })
                                    }
                                }
                            }

                        }
                    }
                } // 48 hours


            });

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    plaintiffBidWithdrawalNotification: async (pl_bid_withdraw_obj,res) => {
        try {
            
            let check_notification = await NotificationSetting.findOne({
                where:{
                    notifiable_id:pl_bid_withdraw_obj.notifiable_id
                }
            });

            
            if(check_notification){
                if(check_notification.receive_bid_withdrawal_notification == '1'){
                    // Plaintiff withdraws a bid LF will receive a notification
                    let plaintiff_bid_withdrawal = {
                        'title': 'receive_bid_withdrawal_notification',
                        'details': `The case that you'd bid on has been withdrawn by plintiff`,
                        'link': `list-single-case-detailed/${pl_bid_withdraw_obj.case_id}`
                    }
                        
                    let payload = {
                        'notifiable_id':pl_bid_withdraw_obj.notifiable_id,
                        'data':JSON.stringify(plaintiff_bid_withdrawal),
                        'type':'receive_bid_withdrawal_notification'
                    }
                    await Notification.create(payload)
                }
            }

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    }

    
}