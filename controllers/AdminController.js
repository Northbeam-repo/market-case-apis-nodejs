import validator from 'validator';
import db from '../models/config.js';
import { Op, Sequelize } from 'sequelize';
import decodeJwtToken from '../utils/decode-jwt-token.js';
import CaseNotification from '../notifications/new-case-notification.js'
const sequelize = db.sequelize;

const FeeStructure = db.FeeStructure;
const UserCase = db.UserCase;
const Category = db.Category;
const CaseDocument = db.CaseDocument;
const CaseLitigationFirmBid = db.CaseLitigationFirmBid
const UserProfileDetail = db.UserProfileDetail
const Users = db.Users
const LawyerAssignedCase = db.LawyerAssignedCase
const Payment = db.Payment
const CaseFavourite = db.CaseFavourite
const Contact = db.Contact
const Notification = db.Notification;
const NotificationSetting = db.NotificationSetting;
const Subscribe = db.Subscribe;

export default {

    addMCFee : async (req,res) => {
        let user_errors = {};
        try {
            
            const { mc_fee_amount, role} = req.body;
            let payload = {};

            if(validator.isEmpty(mc_fee_amount)){
                user_errors.mc_fee_amount = ['marketcase fee amount is required'];
            }

            if(Math.sign(mc_fee_amount) == -1){
                user_errors.mc_fee_amount = ['fee amount must be greater than zero'];
            }

            if(validator.isEmpty(role)){
                user_errors.role = ['role is required'];
            }
            
            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});    
                return;
            }

            if(role == 'litigation_firm'){
                payload = {
                    lf_fee_amount:mc_fee_amount
                }
            }else{
                payload = {
                    lawyer_fee_amount:mc_fee_amount
                }
            }
            // const add_feeses = await FeeStructure.create(payload);
            const add_feeses = await FeeStructure.update(payload,{
                where:{
                    id:1
                }
            });

            if(!add_feeses){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});    
                return;
            }

            res.status(201).json({'success':'true','message':'fee updated'});    
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    updateMCFee : async (req,res) => {
        let user_errors = {};
        try {
            
            const { id, mc_fee_amount, role} = req.body;
            let payload = {};

            if(validator.isEmpty(id)){
                user_errors.id = ['id is required'];
            }
            
            if(validator.isEmpty(mc_fee_amount)){
                user_errors.mc_fee_amount = ['market case fee amount is required'];
            }

            if(validator.isEmpty(role)){
                user_errors.role = ['role is required'];
            }
            
            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});    
                return;
            }

            if(role == 'litigation_firm'){
                payload = {
                    lf_fee_amount:mc_fee_amount
                }
            }else{
                payload = {
                    lawyer_fee_amount:mc_fee_amount
                }
            }
            const update_fee = await FeeStructure.update(payload,{
                where:{
                    id:id
                }
            });

            if(!update_fee){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});    
                return;
            }

            res.status(201).json({'success':'true','message':'fee updated'});    
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    listFeeStructure: async (req,res) => {
        try {
            
            const list_fee_structure = await FeeStructure.findAll();
            res.status(200).json({'success':'true','data':list_fee_structure});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    listFeeStructure1: async (req,res) => {
        try {
            
            const list_fee_structure = await FeeStructure.findAll();
            res.status(200).json({'success':'true','data':list_fee_structure});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    // listAllCases: async (req,res) => {
    //     try {
            
    //         await UserCase.findAll().then((response)=>{
    //             res.status(200).json({'success':'true','data':response})
    //             return;
    //         }).catch((error)=>{
    //             res.status(422).json({'success':'false','message':'error occurred','errors':[error.message]})
    //             return;
    //         });
    //     } catch (error) {
    //         let exception_error = {};
    //         exception_error.exception_error = [error.message];
    //         res.status(422).json({'message':'exception error','errors':exception_error});
    //         return;
    //     }
    // },

    listAllCases: async (req,res) => {
        try {

            let user_errors = {};
            let where_clause = null;
            let all_categories = [];
            let date_now = Date.now(); // this is being used for query filter

            if(validator.isEmpty(req.body.offset)){
                user_errors.offset = ['offset is required for pagination'];
            }
            
            if(validator.isEmpty(req.body.limit)){
                user_errors.limit = ['limit is required for pagination'];
            }
            
            const offset1 = parseInt(req.body.offset);
            const limit = parseInt(req.body.limit);

            let list_categories = await Category.findAll({attributes:['id']});
            for(let category of list_categories){
                all_categories.push(category.id);
            }

            where_clause = {
                published:'1',
                category_id:(req.body.case_type ? req.body.case_type : all_categories),
                financing_type:(req.body.financing_type ? req.body.financing_type : ['New','Sell a Claim']),
                case_status:(req.body.status ? req.body.status : ['waiting','accept','withdraw','decline','completed']) 
                // bid_duration_date:{
                //     [Op.gte]:`${date_now}`
                // }
            }


            const list_all_cases = await UserCase.findAll({
                where:where_clause,
                include:[
                    {
                        model:CaseLitigationFirmBid
                    }
                ],
                offset: offset1,
                limit: limit,
            });
            // .then((response)=>{
            //     res.status(200).json({'success':'true','data':response})
            //     return;
            // }).catch((error)=>{
            //     res.status(422).json({'success':'false','message':'error occurred','errors':[error.message]})
            //     return;
            // });

            const page_no = 0;
            const no_of_records_per_page = req.body.limit;
            const offset = (page_no-1) * no_of_records_per_page; 
            let no_of_records = null;
            
            no_of_records = await UserCase.count({
                where:where_clause
            });

            const total_pages = Math.ceil(no_of_records / no_of_records_per_page);

            res.status(200).json({'success':'true','data':list_all_cases,'pages':total_pages,'no_of_records':no_of_records})
            return;
            
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    deleteCaseById: async (req,res) => {
        try {
         
            let user_errors = {};
            const { case_id } = req.body;

            if(validator.isEmpty(case_id)){
                user_errors.case_id = ['case id is required'];
                res.status(422).json({'success':'true','message':'error occurred','errors':user_errors});
                return;
            }
            
            CaseNotification.sendCaseDeletionNotification(case_id,res);
            
            await Payment.destroy({
                where:{
                    case_id:case_id
                }
            });

            await LawyerAssignedCase.destroy({
                where:{
                    case_id:case_id
                }
            });

            await CaseLitigationFirmBid.destroy({
                where:{
                    case_id:case_id
                }
            });

            await CaseDocument.destroy({
                where:{
                    case_id:case_id
                }
            });

            await UserCase.destroy({
                where:{
                    id:case_id
                }
            });

            await CaseFavourite.destroy({
                where:{
                    id:case_id
                }
            });

            res.status(200).json({'success':'true','message':'case deleted'});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },


    disableCaseById: async (req,res) => {
        try {
            let user_errors = {};
            let payload = {};
            let bids_payload = {};

            if(validator.isEmpty(req.body.case_id)){
                user_errors.case_id = ['case id is required'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            const disable_case = await UserCase.findOne({
                where:{
                    id:req.body.case_id
                }
            });

            if(disable_case){

                payload = (disable_case.active == 1 ? {active:'0'} : {active:'1'});
                // console.log(payload); return;
                await UserCase.update(payload,{
                    where:{
                        id:req.body.case_id
                    }
                });

                const disable_case_bids = await CaseLitigationFirmBid.findAll({
                    where:{
                        case_id:req.body.case_id
                    }
                });



                bids_payload = disable_case_bids.active == 1 ? {active:'0'} : {active:'1'};
                
                await CaseLitigationFirmBid.update(payload,{
                    where:{
                        case_id:req.body.case_id
                    }
                });
            }

            res.status(200).json({'success':'true','message':'case status changed'});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    // Auction Management
    listCaseWithBids: async (req,res) => {
        try {
            let user_errors = {};
            let logged_in_user = null;            
            let list_user_cases = null;
            logged_in_user = decodeJwtToken(req,res);
            const offset1 = parseInt(req.body.offset);
            const limit = parseInt(req.body.limit);

            const { search_key } = req.body;

            if(validator.isEmpty(req.body.offset)){
                user_errors.offset = ['offset is required for pagination'];
            }

            if(validator.isEmpty(req.body.limit)){
                user_errors.limit = ['limit is required for pagination'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'true','message':'error occured','errors':user_errors});
                return;
            }


            const page_no = 0;
            const no_of_records_per_page = req.body.limit;
            const offset = (page_no-1) * no_of_records_per_page; 
            let no_of_records = null;

            if(search_key.length >= 1){
                list_user_cases = await CaseLitigationFirmBid.findAll({
                    where:{
                        status:`${search_key}`
                    },
                    include:[
                        {
                            model:UserCase,
                            where:{
                                published:'1'
                            }
                        }
                    ],
                    order:[
                        ['id','desc']
                    ],
                    offset: offset1,
                    limit: limit,
                });

                no_of_records = await CaseLitigationFirmBid.count({
                    where:{
                        status:`${search_key}`
                    },
                    include:[
                        {
                            model:UserCase,
                            where:{
                                published:'1'
                            }   
                        }
                    ]
                });

            }else{
                
                list_user_cases = await CaseLitigationFirmBid.findAll({
                    include:[
                        {
                            model:UserCase,
                            where:{
                                published:'1'
                            }
                        }
                    ],
                    order:[
                        ['id','desc']
                    ],
                    offset: offset1,
                    limit: limit,
                });

                no_of_records = await CaseLitigationFirmBid.count({
                    include:[
                        {
                            model:UserCase,
                            where:{
                                published:'1'
                            }   
                        }
                    ]
                });
            }

            // if(req.body.case_status == 'waiting'){
            //     no_of_records = await UserCase.count({
            //         where:{
            //             case_poster_id:logged_in_user.userId,
            //             case_status:req.body.case_status,
            //             published:'1'
            //         }
            //     });
            // }else if(req.body.case_status == 'accept'){
            //     no_of_records = await UserCase.count({
            //         where:{
            //             case_poster_id:logged_in_user.userId,
            //             case_status:req.body.case_status,
            //             published:'1'
            //         }
            //     });
            // }else if(req.body.case_status == 'completed'){
            //     no_of_records = await UserCase.count({
            //         where:{
            //             case_poster_id:logged_in_user.userId,
            //             case_status:req.body.case_status,
            //             published:'1'
            //         }
            //     });
            // }

            const total_pages = Math.ceil(no_of_records / no_of_records_per_page);

            res.status(200).json({'success':'true','data':list_user_cases,'pages':total_pages,'no_of_records':no_of_records});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;  
        }
    },

    listBidsOnCase: async (req,res) => {
        try {
            const user_errors = {};
            const { case_id } = req.body;
            
            if(validator.isEmpty(case_id)){
                user_errors.case_id = ['case id is required'];
                res.status(422).json({'success':'true','message':'error occured','errors':user_errors});
                return;
            }

            const list_bids_on_case = await sequelize.query(`SELECT * FROM case_litigation_firm_bids INNER JOIN user_profile_details ON case_litigation_firm_bids.user_id = user_profile_details.user_id WHERE case_litigation_firm_bids.case_id = ${case_id} ORDER BY case_litigation_firm_bids.id DESC`);

            res.status(200).json({'success':'true','data':list_bids_on_case[0]});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;  
        }
    },

    approveDisApproveUser: async (req,res) => {
        let user_errors = {};
        try {

            let approved_at = new Date(new Date().getTime());
            approved_at = approved_at.toString()

            const get_user_info = await Users.findOne({
                where:{
                    id:req.body.user_id
                }
            });

            let status = get_user_info.status;
            let new_status = null;
            if(status == 'pending'){
                new_status = 'approved'
            }else{
                new_status = 'pending'
            }

            const qResult = await Users.update(
                {
                    status:new_status,
                    approved_at:approved_at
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

    listContactUs: async (req,res) => {
        try {

            let user_errors = {};
            if(validator.isEmpty(req.body.offset)){
                user_errors.offset = ['offset is required for pagination'];
            }
            
            if(validator.isEmpty(req.body.limit)){
                user_errors.limit = ['limit is required for pagination'];
            }

            const offset1 = parseInt(req.body.offset);
            const limit = parseInt(req.body.limit);

            const list_contact_us = await Contact.findAll({
                offset:offset1,
                limit:limit
            });

            const page_no = 0;
            const no_of_records_per_page = req.body.limit;
            const offset = (page_no-1) * no_of_records_per_page; 
            const response = await Contact.count({});

            const total_pages = Math.ceil(response / no_of_records_per_page);

            // res.status(200).json({'success':'true','data':avilable_cases_for_bid,'total_pages':total_pages});

            res.status(200).json({'success':'true','data':list_contact_us,'total_pages':total_pages});
            return;
            
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    listUserWithPendingStatus: async (req,res) => {

        try {
            
            if(validator.isEmpty(req.body.offset)){
                user_errors.offset = ['offset is required'];
            }
            
            if(validator.isEmpty(req.body.limit)){
                user_errors.limit = ['limit is required'];
            }

            const offset1 = parseInt(req.body.offset);
            const limit = parseInt(req.body.limit);

            let list_pending_user = null;
            let list_pending_user_no = null;
            list_pending_user = await Users.findAll({
                where:{
                    status:'pending'
                },
                offset:offset1,
                limit:limit
            });

            const page_no = 0;
            const no_of_records_per_page = req.body.limit;
            const offset = (page_no-1) * no_of_records_per_page; 
            list_pending_user_no = await Users.count({
                where:{
                    status:'pending'
                }
            });

            const total_pages = Math.ceil(list_pending_user_no / no_of_records_per_page);

            res.status(200).json({'success':'true','data':list_pending_user,'total_no_of_users':list_pending_user_no,'total_pages':total_pages});

        } catch (error) {
            res.status(422).json({'success':'false','message':'error occurred','errors':[error.message]});
            return;
        }
    },

    ListNoOfUsersByRole: async (req,res) => {
        
        try {
            
            const { role } = req.body;
            let user_errors = {};

            if(validator.isEmpty(req.body.offset)){
                user_errors.offset = ['offset is required'];
            }
            
            if(validator.isEmpty(req.body.limit)){
                user_errors.limit = ['limit is required'];
            }

            const offset1 = parseInt(req.body.offset);
            const limit = parseInt(req.body.limit);

            if(validator.isEmpty(role)){
                user_errors.role = ['user role is required'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            let list_users = await Users.findAll({
                where:{
                    user_type:role
                },
                offset:offset1,
                limit:limit
            });

            let list_no_users = await Users.count({
                where:{
                    user_type:role
                }
            });

            const page_no = 0;
            const no_of_records_per_page = req.body.limit;
            const offset = (page_no-1) * no_of_records_per_page; 

            const total_pages = Math.ceil(list_no_users / no_of_records_per_page);

            res.status(200).json({'success':'true','data':list_users,'list_no_of_users':list_no_users,'total_pages':total_pages});
            return;

        } catch (error) {
            res.status(422).json({'success':'false','message':'error occurred','errors':[error.message]});
            return;
        }

    },

    listSubscribed: async (req,res) => {
        try {
            let list_subscribe = null;
            let count_subscribe = null;

            if(validator.isEmpty(req.body.offset)){
                user_errors.offset = ['offset is required'];
            }
            
            if(validator.isEmpty(req.body.limit)){
                user_errors.limit = ['limit is required'];
            }

            const offset1 = parseInt(req.body.offset);
            const limit = parseInt(req.body.limit);

            list_subscribe = await Subscribe.findAll({
                offset:offset1,
                limit:limit
            });

            count_subscribe = await Subscribe.count();

            const page_no = 0;
            const no_of_records_per_page = req.body.limit;
            const offset = (page_no-1) * no_of_records_per_page; 

            const total_pages = Math.ceil(count_subscribe / no_of_records_per_page);

            res.status(200).json({'success':'true','data':list_subscribe,'total_pages':total_pages});
            return;
        } catch (error) {
            res.status(422).json({'success':'false','message':'error occurred','errors':error});
            return;
        }
        
        // .then((response)=>{
        //     res.status(200).json({'success':'true','data':response});
        //     return;
        // }).catch((error)=>{
        //     res.status(422).json({'success':'false','message':'error occurred','errors':error});
        //     return;
        // });
    },
}