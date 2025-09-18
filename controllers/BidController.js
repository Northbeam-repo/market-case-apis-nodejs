import validator from 'validator';
import db from '../models/config.js';
import { Op } from "sequelize";
import fs from 'fs';
import PDFDocument from 'pdfkit';
import pkg from 'pdfkit';
const { path } = pkg;
import decodeJwtToken from '../utils/decode-jwt-token.js';
import node_path from "path";
import checkEligibility from '../utils/check-eligibility.js';
import CaseNotification from '../notifications/new-case-notification.js'
import cron from 'node-cron';

const CaseLitigationFirmBid = db.CaseLitigationFirmBid;
const UserProfileDetail = db.UserProfileDetail;
const Users = db.Users;
const UserCase = db.UserCase;
const CaseActivity = db.CaseActivity;
const Category = db.Category;
const Notification = db.Notification;
const NotificationSetting = db.NotificationSetting;
const Payment = db.Payment;

export default {

    submitBid: async (req,res) => {
        let user_errors = {};

        try {
            
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
                
            let date_time_object = new Date();
            let month = date_time_object.getMonth()+1;

            const {message, interest_rate, required_amount, fund_amount, compound_type, minimum_repayment, purchase_price_cap, case_id, plaintiff_id, financing_type, category_id} = req.body;
            let fund_amt = parseInt(fund_amount) // adding this variable in order to convert variable data type to integer for checking negative / positive validation             
            
            const get_profile_completion_percentage = await UserProfileDetail.findOne({
                where:{user_id:logged_in_user.userId}
            });

            if(validator.isEmpty(message)){
                user_errors.message = ['message is required'];
            }

            if(validator.isEmpty(interest_rate)){
                user_errors.interest_rate = ['interest rate is required'];
            }

            if(Math.sign(interest_rate) == -1){
                user_errors.interest_rate = ['interest rate must be greater than zero'];
            }

            if(validator.isEmpty(required_amount)){
                user_errors.required_amount = ['required amount is required'];
            }

            if(Math.sign(fund_amt) == -1){
                user_errors.fund_amount = ['fund amount must be greater than zero'];
            }

            if(validator.isEmpty(fund_amount)){
                user_errors.fund_amount = ['fund amount is required'];
            }

            if(validator.isEmpty(compound_type)){
                user_errors.compound_type = ['compound type is required'];
            }

            if(validator.isEmpty(purchase_price_cap)){
                user_errors.purchase_price_cap = ['purchase price cap is required'];
            }

            if(Math.sign(purchase_price_cap) == -1){
                user_errors.purchase_price_cap = ['purchase price cap must be greater than zero'];
            }

            if(validator.isEmpty(minimum_repayment)){
                user_errors.minimum_repayment = ['minimum repayment is required'];
            }

            if(Math.sign(minimum_repayment) == -1){
                user_errors.minimum_repayment = ['minimum repayment must be greater than zero'];
            }

            if(validator.isEmpty(case_id)){
                user_errors.case_id = ['case id is required'];
            }

            if(validator.isEmpty(plaintiff_id)){
                user_errors.plaintiff_id = ['plaintiff id is required'];
            }

            if(validator.isEmpty(financing_type)){
                user_errors.plaintiff_id = ['financing type is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
            }

            let bid_payload = {
                message:message,
                interest_rate:interest_rate,
                amount_required:required_amount,
                fund_amount:fund_amount,
                compound_type:compound_type,
                category_id:category_id,
                minimum_repayment:minimum_repayment,
                purchase_price_cap:purchase_price_cap,
                case_id:case_id,
                user_id:logged_in_user.userId,
                plaintiff_id:plaintiff_id,
                financing_type:financing_type,
                reg_month:month
            }
            
            const check_pending_status = await Users.findOne({
                where:{
                    id:logged_in_user.userId
                }
            });
            
            const perc = await checkEligibility.checkProfilePercentage(req,res);
            console.log(perc);
            if(perc[0] != 100 || perc[1] != 100 || perc[2] != 100 || perc[3] != 100){
                user_errors.bid_error = ['your bid can not be submitted with incomplete profile, Please complete your Profile'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }else if(check_pending_status.dataValues.status == 'pending'){
                user_errors.pending_profile_status = ['your profile is pending, please contact admin@marketcase.com'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            let bid_submitted = await CaseLitigationFirmBid.findOrCreate({
                where:{
                    case_id:case_id,
                    user_id:logged_in_user.userId                
                },
                defaults:bid_payload
            });

            if(!bid_submitted){
                user_errors.db_error = ['bid could not be submitted'];
                res.status(201).json({'success':'false','message':'error occurred','errors':error});
            }

            if(bid_submitted){

                let get_case_litigation_bid_details = await CaseLitigationFirmBid.findOne(
                    {
                        where: {
                            case_id:case_id,
                            user_id:logged_in_user.userId
                        }
                    });
                
                let check_notification_settings = await NotificationSetting.findOne({
                    where:{
                        notifiable_id:get_case_litigation_bid_details.plaintiff_id
                    }
                });

                if(check_notification_settings.receive_bid_notification == 1){
                                            
                    let case_data = {
                        'title': `You've received a new Bid`,
                        'details': message,
                        'link': `litigation-firm-bids/${bid_submitted[0].dataValues.case_id}`
                    }

                    let payload = {
                        'notifiable_id':bid_submitted[0].dataValues.plaintiff_id,
                        'data':JSON.stringify(case_data),
                        'type':'receive_bid_notification'
                    }

                    await Notification.create(payload);
                }
            }

            res.status(201).json({'success':'true','message':'bid submitted'});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
        
    },

    // This function works for both LF and Plaintiff Change Bid Status By Plaintiff accept / reject / withdraw etc and LF can decline etc (changeCaseStatusByPlaintiff function is depriciated which is available in this file)
    changeBidStatus: async (req,res) => {

        let user_errors = {};
        try {    
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            let case_litigation_accept_bids = null;
            const {case_type,case_id,status} = req.body;

            if(validator.isEmpty(case_id)){
                user_errors.case_id = ['case id is required'];
            }

            if(validator.isEmpty(status)){
                user_errors.status = ['status is required'];
            }

            if(Object.keys(user_errors).length != 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            // For New / Plaintiff Posted Case
            if(logged_in_user.userType != 'litigation_firm'){
                if(status == 'accept'){
                    case_litigation_accept_bids = await CaseLitigationFirmBid.update({
                        status:status
                    },
                    {
                        where: {
                            case_id:case_id,
                            user_id:req.body.user_id
                        }
                    });

                    case_litigation_accept_bids = await CaseLitigationFirmBid.update({
                        status:'decline'
                    },
                    {
                        where: {
                            case_id:case_id,
                            [Op.not]:[
                                {user_id:req.body.user_id}
                            ]
                        }
                    });


                    // const get_lfs = await Users.findAll({
                    //     where:{
                    //         user_type:'litigation_firm',
                    //         [Op.not]:[
                    //             {id:req.body.user_id}
                    //         ]
                    //     }
                    // });
        
                    // // Notify other LFs that bid has been assigned to another LF
                    // let check_notification_other_bid_accept = null;
                    // let check_notification_bid_accept = null;
                    // for(let lfs of get_lfs){
                    //     check_notification_other_bid_accept = await NotificationSetting.findOne({
                    //         where:{
                    //             // notifiable_id:logged_in_user.userId,
                    //             notifiable_id:lfs.id,
                    //             receive_new_case_notification:1
                    //         }
                    //     });

                    //     if(check_notification_other_bid_accept.receive_plaintiff_other_bid_accept == 1){
                                            
                    //         let bid_accept_data = {
                    //             'title': `You've received a Bid Accepting Notification`,
                    //             'details': 'An other Litigation Funder has been selected for this case',
                    //             'link': `litigation-firm-bids/${case_id}`
                    //         }
        
                    //         let payload = {
                    //             'notifiable_id':lfs.id,
                    //             'data':JSON.stringify(bid_accept_data),
                    //             'type':'receive_plaintiff_other_bid_accept'
                    //         }
        
                    //         await Notification.create(payload);
                    //     }

                    // }
                    
                    // // Notify LF who's bid is accepted
                    // const get_sng_lfs = await Users.findAll({
                    //     where:{
                    //         user_type:'litigation_firm',
                    //         id:req.body.user_id
                    //     }
                    // });

                    // // console.log(get_sng_lfs[0].id);
                    // // return;
                    // check_notification_bid_accept = await NotificationSetting.findOne({
                    //     where:{
                    //         // notifiable_id:logged_in_user.userId,
                    //         notifiable_id:get_sng_lfs[0].id,
                    //         receive_plaintiff_bid_accept:'1'
                    //     }
                    // });

                    // // console.log(check_notification_bid_accept);
                    // // return;
                    // if(check_notification_bid_accept.receive_plaintiff_bid_accept == 1){
                                        
                    //     let bid_accept_data = {
                    //         'title': `You've received a Bid Accepting Notification`,
                    //         'details': 'You have been selected for this case',
                    //         'link': `litigation-firm-bids/${case_id}`
                    //     }
    
                    //     let payload = {
                    //         'notifiable_id':get_sng_lfs[0].id,
                    //         'data':JSON.stringify(bid_accept_data),
                    //         'type':'receive_plaintiff_bid_accept'
                    //     }
    
                    //     await Notification.create(payload);
                    // }else{
                    //     console.log('no');
                    // }

                }else if(status == 'withdraw'){
                    // let check_signature = await CaseLitigationFirmBid.findOne({
                    //     where:{
                    //         case_id:case_id,
                    //         user_id:req.body.user_id,
                    //         litigation_firm_signature: {
                    //             [Op.is]:null
                    //         }
                    //     }
                    // });

                    let check_payment = await Payment.findOne({
                        where:{
                            case_id:case_id,
                            user_id:req.body.user_id
                        }
                    });
                    
                    if(check_payment != null){
                        user_errors.with_draw = ['litigation funder has signed the agreement and have made the payment, you can not with draw this bid now'];
                        res.status(422).json({'status':'false','message':'error occurred','errors':user_errors});
                        return;
                    }

                    case_litigation_accept_bids = await CaseLitigationFirmBid.destroy(
                    {
                        where: {
                            case_id:case_id,
                            user_id:req.body.user_id
                        }
                    });

                    let pl_bid_withdraw_obj = {
                        case_id:case_id,
                        notifiable_id:req.body.user_id
                    }
                    CaseNotification.plaintiffBidWithdrawalNotification(pl_bid_withdraw_obj,res);

                }else{
    
                    case_litigation_accept_bids = await CaseLitigationFirmBid.update({
                        status:status
                    },
                    {
                        where: {
                            case_id:case_id,
                            user_id:req.body.user_id
                        }
                    });
                }
            }else{ // For Sell a Claim / Litigation Posted Case
            
                if(case_type == 'Sell a Claim'){
                    if(status == 'accept'){
                        case_litigation_accept_bids = await CaseLitigationFirmBid.update({
                            status:status
                        },
                        {
                            where: {
                                case_id:case_id,
                                user_id:req.body.user_id
                            }
                        });
    
                        case_litigation_accept_bids = await CaseLitigationFirmBid.update({
                            status:'decline'
                        },
                        {
                            where: {
                                case_id:case_id,
                                [Op.not]:[
                                    {user_id:req.body.user_id}
                                ]
                            }
                        });
                    }else if(status == 'withdraw'){
                        let check_signature = await CaseLitigationFirmBid.findOne({
                            where:{
                                case_id:case_id,
                                user_id:req.body.user_id,
                                litigation_firm_signature: {
                                    [Op.is]:null
                                }
                            }
                        });
                        
                        if(check_signature == null){
                            user_errors.with_draw = ['litigation funder has signed the agreement, you can not with draw this bid now'];
                            res.status(422).json({'status':'false','message':'error occurred','errors':user_errors});
                            return;
                        }
    
                        case_litigation_accept_bids = await CaseLitigationFirmBid.destroy(
                        {
                            where: {
                                case_id:case_id,
                                user_id:req.body.user_id
                            }
                        });
                    }else{
                        
                        case_litigation_accept_bids = await CaseLitigationFirmBid.update({
                            status:status
                        },
                        {
                            where: {
                                case_id:case_id,
                                user_id:req.body.user_id
                            }
                        });
                    }
                }else{
                    if(status == 'withdraw'){

                        let get_case_litigation_bid_details = await CaseLitigationFirmBid.findOne(
                        {
                            where: {
                                case_id:case_id,
                                user_id:logged_in_user.userId
                            }
                        });

                        case_litigation_accept_bids = await CaseLitigationFirmBid.destroy(
                        {
                            where: {
                                case_id:case_id,
                                user_id:logged_in_user.userId
                            }
                        });

                        if(case_litigation_accept_bids){
                            let check_notification_settings = await NotificationSetting.findOne({
                                where:{
                                    notifiable_id:get_case_litigation_bid_details.plaintiff_id
                                }
                            });
                            
                            if(check_notification_settings.receive_bid_withdrawal_notification == 1){

                                let case_data = {
                                    'title': `You've received a Bid withdraw Notification`,
                                    'details': `The bid that's been withdrawn by litigation firm was offering ${get_case_litigation_bid_details.fund_amount} fund amount with interest rate of ${get_case_litigation_bid_details.interest_rate}%`,
                                    'link': `case-detail/${get_case_litigation_bid_details.case_id}`
                                }
                
                                let payload = {
                                    'notifiable_id':get_case_litigation_bid_details.plaintiff_id,
                                    'data':JSON.stringify(case_data),
                                    'type':'receive_bid_withdrawal_notification'
                                }
                
                                await Notification.create(payload);
                            }
                        }

                    }else{

                        let get_case_litigation_bid_details = await CaseLitigationFirmBid.findOne(
                        {
                            where: {
                                case_id:case_id,
                                user_id:logged_in_user.userId
                            }
                        });

                        case_litigation_accept_bids = await CaseLitigationFirmBid.update({
                            status:status
                        },
                        {
                            where: {
                                case_id:case_id,
                                user_id:logged_in_user.userId
                            }
                        });

                        if(case_litigation_accept_bids){

                            let check_notification_settings = await NotificationSetting.findOne({
                                where:{
                                    notifiable_id:get_case_litigation_bid_details.plaintiff_id
                                }
                            });

                            if(check_notification_settings.receive_bid_decline_notification == 1){

                                let case_data = {
                                    'title': `You've received a Bid decline Notification`,
                                    'details': `The bid that's been declined by litigation firm was offering ${get_case_litigation_bid_details.fund_amount} fund amount with interest rate of ${get_case_litigation_bid_details.interest_rate}%`,
                                    'link': `case-detail/${get_case_litigation_bid_details.case_id}`
                                }
                
                                let payload = {
                                    'notifiable_id':get_case_litigation_bid_details.plaintiff_id,
                                    'data':JSON.stringify(case_data),
                                    'type':'receive_bid_decline_notification'
                                }
                
                                await Notification.create(payload);
                            }
                        }
                    }
                }
            }

            if(!case_litigation_accept_bids){
                user_errors.db_error = ['record could not be added'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }
            
            res.status(200).json({'success':'true','message':'case status changed'});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;           
        }
    },


    // Litigation and Plaintiff signature on Agreement
    litigationAgreement: async (req,res) => {
        
        let user_errors = {};
        try {    
            
            // res.status(200).json(req.files);
            // return;
            const {case_id, litigation_id, case_poster_id, agreement_content, signature_date} = req.body;
            let case_litigation_agreement_signature = null;    

            if(req.files.length <= 0){
                user_errors.signature_missing = [`please provide plaintiff or litigation's signature`];
                res.status(422).json({'success':'true','message':'error occurred','errors':user_errors});
                return;
            }

            if(!req.files[0].fieldname == 'plaintiff_signature' || !req.files[0].fieldname == 'litigation_firm_signature'  || !req.files[1].fieldname == 'pl_lf_agreement_doc'){
                user_errors.signature_missing = [`please provide plaintiff or litigation's signature or agreement document`]
            }

            const plaintiff_signature = req.files[0].fieldname == 'plaintiff_signature' && req.files[0].path;
            const litigation_firm_signature = req.files[0].fieldname == 'litigation_firm_signature' && req.files[0].path;
            const plaintiff_litigation_signature = req.files[1].fieldname == 'pl_lf_agreement_doc' && req.files[1].path;

            if(validator.isEmpty(case_id)){
                user_errors.case_id = ['please provide case id'];
            }

            if(validator.isEmpty(litigation_id)){
                user_errors.litigation_id = ['please provide litigation id'];
            }

            if(validator.isEmpty(case_poster_id)){
                user_errors.case_poster_id = ['please provide case poster id'];
            }
            

            if(Object.keys(user_errors).length != 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            if(req.files[0].fieldname == 'litigation_firm_signature'){

                // If Payment has already been made against the case then other LF's agreement will not be accepted 
                let check_lf_payment = await Payment.findOne({
                    where:{
                        case_id:case_id
                    }
                });
                
                if(check_lf_payment != null){
                    user_errors.with_draw = ['case has been assigned to another Litigation firm, you can not sign an agreement now'];
                    res.status(422).json({'status':'false','message':'error occurred','errors':user_errors});
                    return;
                }

                case_litigation_agreement_signature = await CaseLitigationFirmBid.update({
                    litigation_firm_signature:litigation_firm_signature,
                    litigation_firm_signature_date:signature_date,
                    pl_lf_agreement_doc:plaintiff_litigation_signature
                },
                {
                    where: {
                        case_id:case_id,
                        user_id:litigation_id
                    }
                });


                // Moved in Payment Controller
                // await CaseActivity.create({
                //     activity_date:Date.now(),
                //     activity_details:'You have acquired funding',
                //     case_id:case_id,
                //     user_id:litigation_id,
                //     activity_type:'update_case_status'
                // });
                
                // CaseNotification.caseAssignNotification(req,res);

            }else{
                case_litigation_agreement_signature = await CaseLitigationFirmBid.update({
                    plaintiff_signature:plaintiff_signature,
                    plaintiff_signature_date:signature_date
                },
                {
                    where: {
                        case_id:case_id,
                        user_id:litigation_id
                    }
                });

                let check_notification_settings = await NotificationSetting.findOne({
                        where:{
                            notifiable_id:litigation_id
                        }
                    });
                    
                    if(check_notification_settings.contract_signing_notification == 1){

                        let case_data = {
                            'title': `You've received a Contract Signing Notification`,
                            'details': `The Contract has Signing and payment has also been made`,
                            'link': `case-detail/${case_id}`
                        }
        
                        let payload = {
                            'notifiable_id':litigation_id,
                            'data':JSON.stringify(case_data),
                            'type':'contract_signing_notification'
                        }
        
                        await Notification.create(payload);
                    }

                    const get_lfs = await Users.findAll({
                        where:{
                            user_type:'litigation_firm',
                            [Op.not]:[
                                {id:req.body.litigation_id}
                            ]
                        }
                    });
        
                    // Notify other LFs that bid has been assigned to another LF
                    let check_notification_other_bid_accept = null;
                    let check_notification_bid_accept = null;
                    for(let lfs of get_lfs){
                        check_notification_other_bid_accept = await NotificationSetting.findOne({
                            where:{
                                notifiable_id:lfs.id,
                                receive_plaintiff_other_bid_accept:'1'
                            }
                        });

                        if(check_notification_other_bid_accept){

                            if(check_notification_other_bid_accept.receive_plaintiff_other_bid_accept == "1"){
                                                
                                let bid_accept_data = {
                                    'title': `You've received a Bid Accepting Notification`,
                                    'details': 'An other Litigation Funder has been selected for this case',
                                    'link': `litigation-firm-bids/${case_id}`
                                }
            
                                let payload = {
                                    'notifiable_id':lfs.id,
                                    'data':JSON.stringify(bid_accept_data),
                                    'type':'receive_plaintiff_other_bid_accept'
                                }
            
                                await Notification.create(payload);
                            }
                        }

                    }
                    
                    // Notify LF who's bid is accepted
                    const get_sng_lfs = await Users.findOne({
                        where:{
                            user_type:'litigation_firm',
                            id:req.body.litigation_id
                        }
                    });

                    check_notification_bid_accept = await NotificationSetting.findOne({
                        where:{
                            notifiable_id:get_sng_lfs.dataValues.id,
                            receive_plaintiff_bid_accept:'1'
                        }
                    });

                    if(check_notification_bid_accept){
                        if(check_notification_bid_accept.receive_plaintiff_bid_accept == '1'){
                            let bid_accept_data = {
                                'title': `You've received a Bid Accepting Notification`,
                                'details': 'You have been selected for this case',
                                'link': `litigation-firm-bids/${case_id}`
                            }

                            let payload = {
                                'notifiable_id':get_sng_lfs.dataValues.id,
                                'data':JSON.stringify(bid_accept_data),
                                'type':'receive_plaintiff_bid_accept'
                            }

                            await Notification.create(payload);
                        }
                    }else{
                        console.log('no');
                    }
            }

            if(!case_litigation_agreement_signature){
                user_errors.db_error = ['record could not be added'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }
            
            // Create a agreement document between plaintiff and LF
            const doc = new PDFDocument();
            let path1 = node_path.resolve(`./public/${case_poster_id}/case_documents/${case_id}/palintiff_LF_agreement.pdf`);
            doc.pipe(fs.createWriteStream(path1));

            let pdf_fonts = node_path.resolve('./public/fonts/New Aeonik Trials/aeoniktrial-regularitalic.otf')
            doc
            .font(pdf_fonts)
            .fontSize(12)
            .text(`${agreement_content}`, 100, 100);

            // Finalize PDF file
            doc.end();

            res.status(200).json({'success':'true','message':'signature added'});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }  
    },

    listLitigationBids: async (req,res) => {
        let user_errors = {};
        
        try {

            await CaseLitigationFirmBid.findAll({

                include: [
                    {
                        model:Users
                    },
                    {
                        model:UserProfileDetail
                    }
                ]
            }).then((response)=>{
                res.status(200).json({'status':'true','data':response});
                return;
            }).catch((error)=>{
                user_errors.exception_error = [error.message]
                res.status(200).json({'status':'false','message':'error occurred','errors':user_errors});
                return;
            });
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    listLitigationBidsByFilter: async (req,res) => {
        let user_errors = {};
        let filter_bids = {}
        try {

            if(req.body.compound_type){
                filter_bids = {
                    compound_type:req.body.compound_type
                }
            }else if(req.body.purchase_price_cap){
                filter_bids = {
                    purchase_price_cap:req.body.purchase_price_cap
                }
            }else if(req.body.minimum_repayment){
                filter_bids = {
                    minimum_repayment:req.body.minimum_repayment
                }
            }

            await CaseLitigationFirmBid.findAll({
                where:filter_bids,
                include: [
                    {
                        model:UserProfileDetail
                    }
                ]
            }).then((response)=>{
                res.status(200).json({'status':'true','data':response});
                return;
            }).catch((error)=>{
                user_errors.exception_error = [error.message]
                res.status(200).json({'status':'false','message':'error occurred','errors':user_errors});
                return;
            });
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    // Outstanding Bids
    listBidsByStatus: async (req,res) => {
        try {
            let user_errors = {};
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            let where_clause = [];
            
            if(validator.isEmpty(req.body.status)){
                user_errors.status = ['case status is required'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors})
                return;
            }

            let all_categories = [];
            let list_categories = await Category.findAll({attributes:['id']});
            for(let category of list_categories){
                all_categories.push(category.id);
            }

            
            
            where_clause = {
                user_id:logged_in_user.userId,
                status:req.body.status,
                category_id:(req.body.case_type ? req.body.case_type : all_categories),
                financing_type:(req.body.financing_type ? req.body.financing_type : ['New','Sell a Claim']),
                active:'1'
            }
            
            let sort_funding = null;
            sort_funding = (req.body.sort_funding ? req.body.sort_funding : 'ASC');


            const qResult = await CaseLitigationFirmBid.findAll({
                
                where:where_clause,
                include:[
                    {
                        model:UserCase,
                    },
                    {
                        model:Users,
                        attributes:{
                            exclude:['password','verification_code','createdAt','updatedAt']
                        }
                    },
                    {
                        model:UserProfileDetail,
                    },
                ],
                order:[
                    ['fund_amount',sort_funding]
                ]
            });

            res.status(200).json({'success':'true','data':qResult});

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;           
        }
    },

    // LF Case Management (Active / Completed)
    listLFCasesByStatus: async (req,res) => {
        try {
            let user_errors = {};
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);

            if(validator.isEmpty(req.body.offset)){
                user_errors.offset = ['offset is required for pagination'];
            }

            if(validator.isEmpty(req.body.limit)){
                user_errors.limit = ['limit is required for pagination'];
            }

            const offset1 = parseInt(req.body.offset);
            const limit = parseInt(req.body.limit);
            


            if(validator.isEmpty(req.body.case_status)){
                user_errors.case_status = ['case status is required'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            const qResult = await CaseLitigationFirmBid.findAll({
                where:{
                    user_id:logged_in_user.userId,
                    status:req.body.case_status,
                    active:'1'
                },
                include:[
                    {
                        model:UserCase,
                    },
                    {
                        model:Users,
                        attributes:{
                            exclude:['password','verification_code','createdAt','updatedAt']
                        }
                    },
                    {
                        model:UserProfileDetail,
                    },
                    {
                        model:CaseActivity,
                        order:[
                            ['id','DESC']
                        ],
                        limit:1
                    }
                ],
                offset: offset1,
                limit: limit,
            });     

            const no_of_records = await CaseLitigationFirmBid.count({
                where:{
                    user_id:logged_in_user.userId,
                    status:req.body.case_status,
                },
            });

            const page_no = 0;
            const no_of_records_per_page = limit;
            const offset = (page_no-1) * no_of_records_per_page; 
            let total_pages = Math.ceil(no_of_records / no_of_records_per_page);
            total_pages = total_pages ? total_pages : 1;

            res.status(200).json({'success':'true','data':qResult,'total_pages':total_pages,'no_of_records':no_of_records});
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    }
}