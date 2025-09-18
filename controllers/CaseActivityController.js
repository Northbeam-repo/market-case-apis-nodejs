import validator from 'validator';
import db from '../models/config.js';
import { Sequelize } from 'sequelize';
import decodeJwtToken from '../utils/decode-jwt-token.js';
import CaseNotification from '../notifications/new-case-notification.js'
const CaseActivity = db.CaseActivity;
const UserCase = db.UserCase;
const Users = db.Users;
const UserProfileDetail = db.UserProfileDetail;
const sequelize = db.sequelize;
export default {
    addCaseActivity: async (req,res) => {
        let user_errors = {};
        let payload = "";
        try {            
            const {activity_details, case_id, user_id, activity_type} = req.body;
            
            if(validator.isEmpty(activity_details)){
                user_errors.activity_details = ['activity details is required'];
            }

            if(activity_details.length <= 4){
                user_errors.activity_details = ['activity details must be 5 characters long'];
            }

            if(validator.isEmpty(case_id)){
                user_errors.case_id = ['case id is required'];
            }

            if(validator.isEmpty(user_id)){
                user_errors.user_id = ['user id is required'];
            }

            if(validator.isEmpty(activity_type)){
                user_errors.activity_type = ['activity type is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            if(activity_type == 'update_case_status'){
                payload = {
                    activity_date:Date.now(),
                    activity_details:activity_details,
                    case_id:case_id,
                    user_id:user_id,
                    activity_type:activity_type
                }

                let case_act_details_obj = {
                    'case_id':case_id,
                    'activity_details':activity_details
                }

                CaseNotification.newCaeActivityStatusUpdate(case_act_details_obj,res);
            }else if(activity_type == 'request_for_update'){
                payload = {
                    activity_date:Date.now(),
                    activity_details:activity_details,
                    case_id:case_id,
                    user_id:user_id,
                    activity_type:activity_type
                }
            }else if(activity_type == 'add_event'){
                const {event_title, event_date, event_time} = req.body

                if(validator.isEmpty(event_title)){
                    user_errors.event_title = ['event title is required'];
                }

                if(event_title.length >= 254){
                    user_errors.event_title = ['event title must be less than 255 characters'];
                }

                if(validator.isEmpty(event_date)){
                    user_errors.event_date = ['event date is required'];
                }

                if(validator.isEmpty(event_time)){
                    user_errors.event_time = ['event time is required'];
                }
    
                if(Object.keys(user_errors).length > 0){
                    res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                    return;
                }

                payload = {
                    activity_date:Date.now(),
                    activity_details:activity_details,
                    event_title:event_title,
                    event_date:event_date,
                    event_time:event_time,
                    case_id:case_id,
                    user_id:user_id,
                    activity_type:activity_type
                }

                let case_act_details_obj = {
                    'case_id':case_id,
                    'event_title':event_title,
                    'activity_details':activity_details
                }

                CaseNotification.newCaeActivityEvent(case_act_details_obj,res);
                
            }

            const add_activity_result = await CaseActivity.create(payload);
            if(!add_activity_result){
                user_errors.db_error = ['activity can not be recorded'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            res.status(201).json({'success':'true','message':'activity recoded'});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    updateActivityResponse: async (req,res) => {
        try {

            let user_errors = {};
            const {activity_details, case_id, user_id, activity_id} = req.body;
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);

            if(validator.isEmpty(activity_details)){
                user_errors.activity_details = ['activity details is required'];
            }

            if(validator.isEmpty(case_id)){
                user_errors.case_id = ['case id is required'];
            }

            if(validator.isEmpty(user_id)){
                user_errors.user_id = ['user id is required'];
            }

            if(validator.isEmpty(activity_id)){
                user_errors.activity_id = ['activity id is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            let payload = {
                activity_response:activity_details,
                user_id:logged_in_user.userId,
                case_id:case_id
            }

        const update_activity_result = await CaseActivity.update(payload,{
            where:{
                id:activity_id
            }
        });

        if(!update_activity_result){
            user_errors.db_error = ['activity can not be recorded'];
            res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
            return;
        }

        res.status(201).json({'success':'true','message':'activity response added'});
        return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    listActivityByCase: async (req,res) => {

        let user_errors = {};

        try {

            if(validator.isEmpty(req.body.case_id)){
                user_errors.case_id = ['please provide case id'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            let list_case_activity_result = await CaseActivity.findAll({
                where:{
                    case_id:req.body.case_id
                },
                include:[
                    {
                        model:UserProfileDetail
                    },
                    {
                        model:UserCase
                    }
                ]
            });

            // let list_case_activity_result = await sequelize.query(`SELECT * FROM case_activities INNER JOIN user_profile_details ON case_activities.lawyer_id INNER JOIN user_cases ON case_activities.case_id = user_cases.id WHERE case_activities.case_id = ${req.body.case_id}`);
            
            res.status(200).json({'success':'true','data':list_case_activity_result});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    // updateActivity: async (req,res) => {
        
    // }
}
