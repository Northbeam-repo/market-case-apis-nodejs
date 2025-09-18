import validator from 'validator';
import db from "../models/config.js";
const Users = db.Users;
const Chat = db.Chat;
const NotificationSetting = db.NotificationSetting;
const Notification = db.Notification;
import mailer from '../utils/mailer.js';
const dir_path = 'public/';
import decodeJwtToken from '../utils/decode-jwt-token.js';

export default {
    addUpdateNotification: async (req,res) => {
        try {

            const { id, which, status } = req.body;
            let qResult = null;
            let user_errors = {};
            
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            // res.status(200).json({'req_body':req.body,'logged in user id':logged_in_user.userId})
            // return;
            let find_user = await NotificationSetting.findOne({
                where:{
                    notifiable_id:logged_in_user.userId
                }
            });

            let payload = {};

            if(which == 'receive_bid_notification'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    receive_bid_notification:status
                }
            }else if(which == 'receive_bid_decline_notification'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    receive_bid_decline_notification:status
                }
            }else if(which == 'receive_bid_withdrawal_notification'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    receive_bid_withdrawal_notification:status
                }
            }else if(which == 'end_of_litigation_firm_bid_period'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    end_of_litigation_firm_bid_period:status
                }
            }else if(which == 'receive_chat_notification'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    receive_chat_notification:status
                }
            }else if(which == 'case_status_update'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    case_status_update:status
                }
            }else if(which == 'contract_signing_notification'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    contract_signing_notification:status
                }
            }else if(which == 'case_removal_notification'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    case_removal_notification:status
                }
            }else if(which == 'receive_new_case_notification'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    receive_new_case_notification:status
                }
            }else if(which == 'receive_plaintiff_other_bid_accept'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    receive_plaintiff_other_bid_accept:status
                }
            }else if(which == 'receive_plaintiff_bid_accept'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    receive_plaintiff_bid_accept:status
                }
            }else if(which == 'receive_case_decline_notification'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    receive_case_decline_notification:status
                }
            }else if(which == 'receive_case_withdrawal_notification'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    receive_case_withdrawal_notification:status
                }
            }else if(which == 'end_of_case_period_notification'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    end_of_case_period_notification:status
                }
            }else if(which == 'new_question_notification'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    new_question_notification:status
                }
            }else if(which == 'new_question_bid_notification'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    new_question_bid_notification:status
                }
            }else if(which == 'new_question_favorite_notification'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    new_question_favorite_notification:status
                }
            }else if(which == 'case_activity_event_notification'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    case_activity_event_notification:status
                }
            }else if(which == 'case_activity_status_update_notification'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    case_activity_status_update_notification:status
                }
            }else if(which == 'new_document_notification'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    new_document_notification:status
                }
            }else if(which == 'bid_window_closure'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    bid_window_closure:status
                }
            }else if(which == 'periodic_bid_window_closed'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    periodic_bid_window_closed:status
                }
            }else if(which == 'receive_bid_withdrawal_notification'){
                payload = {
                    notifiable_id:logged_in_user.userId,
                    receive_bid_withdrawal_notification:status
                }
            }
            

            

            if(!find_user){
                qResult = await NotificationSetting.create(payload);
            }else{
                qResult = await NotificationSetting.update(payload,{
                    where:{
                        notifiable_id:logged_in_user.userId
                    }
                });
            }

            if(!qResult){
                user_errors.db_error = ['notification could not be updated'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            res.status(200).json({'success':'true','message':'notification updated'});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error]
            res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
            return;
        }
    },

    listNotificationById: async (req,res) => {
        try {

            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);

            let user_errors = {};
            if(validator.isEmpty(req.body.user_id)){
                user_errors.user_id = ['user id is required']
                res.status(422).json({'success':'true','message':'error occurred','errors':user_errors});
                return;
            }

            let list_notifications = await NotificationSetting.findOne({
                where:{
                    notifiable_id:req.body.user_id
                    // notifiable_id:logged_in_user.userId
                }
            });

            res.status(200).json({'success':'true','data':list_notifications});
            return;
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error]
            res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
            return;
        }
    },

    listNewNotifications: async (req,res) => {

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

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            const offset1 = parseInt(req.body.offset);
            const limit = parseInt(req.body.limit);

            let list_new_notifications = await Notification.findAll({
                where:{
                    notifiable_id:logged_in_user.userId
                },order:[
                    ['id','DESC']
                ],
                offset: offset1,
                limit: limit,
            });

            const total_unread_notifications = await Notification.findAll({
                where:{
                    status:'0',
                    notifiable_id:logged_in_user.userId
                }
            });

            let current_user_unread_messages = await Chat.count({
                where:{
                    receiver_id:logged_in_user.userId,
                    receiver_status:'0'
                }
            });

            res.status(200).json({'success':'true','data':list_new_notifications,'unread_notifications':total_unread_notifications,'current_user_unread_messages':current_user_unread_messages});
            return;
            
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message]
            res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
            return;
        }
    },

    updateNotificationStatus: async (req,res) => {
        try {
            let user_errors = {};

            const { id } = req.body;

            if(validator.isEmpty(id)){
                user_errors.id = ['notification id is required'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            const update_notification_status = await Notification.update({
                status:'1'
            },{
                where:{
                    id:id   
                }
            });

            if(!update_notification_status){
                user_errors.user_id = ['user id is required'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            res.status(200).json({'success':'true','message':'notification checked'});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error]
            res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
            return;
        }
    }
}