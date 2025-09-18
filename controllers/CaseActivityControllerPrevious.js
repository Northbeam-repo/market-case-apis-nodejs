import validator from 'validator';
import db from '../models/config.js';
const CaseActivity = db.CaseActivity;
const UserCase = db.UserCase;
const Users = db.Users;
const UserProfileDetail = db.UserProfileDetail;

export default {
    addCaseActivity: async (req,res) => {
        let user_errors = {};
        let payload = "";
        try {            
            const {activity_details, case_id, user_id, activity_type} = req.body;
            if(validator.isEmpty(activity_details)){
                user_errors.activity_details = ['activity details is required'];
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
            }else if(activity_type == 'add_event'){
                const {event_title, event_date, event_time} = req.body

                if(validator.isEmpty(event_title)){
                    user_errors.event_title = ['event title is required'];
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
