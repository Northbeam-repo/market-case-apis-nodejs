import validator from 'validator';
import db from '../models/config.js';
import decodeJwtToken from '../utils/decode-jwt-token.js';
import { Op } from 'sequelize';
import { last } from 'pdf-lib';
const sequelize = db.sequelize;
const ChatPermission = db.ChatPermission;
const Chat = db.Chat;
const ChatUser = db.ChatUser;
const Users = db.Users;
const UserProfileDetail = db.UserProfileDetail;
const NotificationSetting = db.NotificationSetting;
const Notification = db.Notification;

export default {
    
    addChatMessage: async (req,res) => {
        let user_errors = {};
        try {
            let payload = {};
            let updated_payload = {};
            let new_media_file = null;
            let logged_in_user = {};            
            logged_in_user = decodeJwtToken(req,res);
            // let last_message = (req.body ? req.body : req.files);
            let last_message = {};
            let size_name = null;
            if(req.files && req.files.length > 0){
                if(Math.round(req.files[0].size / 1024) <= 1024){
                    size_name = 'kb';
                }
                
                if(Math.round(req.files[0].size / 1024) > 1024){
                    size_name = 'mb';
                }

                last_message.media_file = req.files[0].path;
                last_message.mime_type = req.files[0].mimetype;
                last_message.file_name = req.files[0].filename;
                last_message.file_size = `${Math.round(req.files[0].size / 1024)}${size_name}`
            }

            last_message.message = req.body.message;
            last_message.receiver_id = req.body.receiver_id;
            
            let senderId = null;
            senderId = logged_in_user.userId;
            last_message.sender_id = senderId
            const { message, receiver_id, role} = req.body

            if(req.files.length > 0 || !validator.isEmpty(message)){
                if(req.files.length > 0){
                    let media_file = req.files[0].path.replace('public\\','');
                    new_media_file = media_file.replaceAll('\\','/');
                }else{
                    new_media_file = "";
                }

                if(validator.isEmpty(receiver_id)){
                    user_errors.receiver_id = ['replier id is required']
                }
            }else{
                user_errors.empty_message = ['message or media file is required'];
            }
                

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            await ChatUser.findOrCreate({
                where:{
                    sender_id:logged_in_user.userId,
                    receiver_id:receiver_id
                },
                defaults: { 
                    sender_id:logged_in_user.userId,
                    receiver_id:receiver_id
                }
            });

            await ChatUser.findOrCreate({
                where:{
                    sender_id:receiver_id,
                    receiver_id:logged_in_user.userId
                },
                defaults: { 
                    sender_id:receiver_id,
                    receiver_id:logged_in_user.userId
                }
            });

            if(req.files && req.files.length > 0){
                updated_payload = {
                    last_message:message,
                    last_media_file:new_media_file,
                    last_mime_type:(req.files[0].mimetype ? req.files[0].mimetype : ''),
                    last_file_size:`${Math.round(req.files[0].size / 1024)}${size_name}`
                }
            }else{
                updated_payload = {
                    last_message:message,
                    last_media_file:new_media_file,
                    last_mime_type:'',
                    last_file_size:''
                }
            }

            await ChatUser.update(updated_payload,{
                where:{
                    sender_id:logged_in_user.userId,
                    receiver_id:receiver_id
                }
            });

            await ChatUser.update(updated_payload,{
                where:{
                    sender_id:receiver_id,
                    receiver_id:logged_in_user.userId
                }
            });

            if(req.files && req.files.length > 0){
                payload = {
                    'message':message,
                    'sender_id':logged_in_user.userId,
                    'receiver_id':receiver_id,
                    'media_file':new_media_file,
                    'mime_type':req.files[0].mimetype,
                    'file_name':req.files[0].filename,
                    'file_size':`${Math.round(req.files[0].size / 1024)}${size_name}`
                }
            }else{
                payload = {
                    'message':message,
                    'sender_id':logged_in_user.userId,
                    'receiver_id':receiver_id,
                    'media_file':new_media_file
                }
            }

            let check_chat_permission = await ChatPermission.findOrCreate({
                where:{
                    sender_id:logged_in_user.userId,
                    receiver_id:receiver_id,
                },
                defaults: { 
                    sender_id:logged_in_user.userId,
                    receiver_id:receiver_id,
                }
            });

            if(check_chat_permission[0]._options.isNewRecord == true){
                if(logged_in_user.userType == 'plaintiff'){
                    await ChatPermission.update({
                        permission:'1'
                    },    
                    {
                        where:{
                            receiver_id:logged_in_user.userId,
                            sender_id:receiver_id
                        }
                    });
                }
                let last_record = await Chat.create(payload);
                
                last_message.id = last_record.id;
                last_message.sender_status = last_record.sender_status;
                last_message.receiver_status = last_record.receiver_status;
                last_message.createdAt = last_record.createdAt;

                let check_notification_settings = await NotificationSetting.findOne({
                    where:{
                        notifiable_id:receiver_id
                    }
                });
                
                if(check_notification_settings.receive_chat_notification == 1){

                    let case_data = {
                        'title': `You've received a Chat Notification`,
                        'details': `A user want's to chat with you`,
                        // 'link': `case-detail/${get_case_litigation_bid_details.case_id}`
                    }
    
                    let payload = {
                        'notifiable_id':receiver_id,
                        'data':JSON.stringify(case_data),
                        'type':'receive_chat_notification'
                    }
    
                    await Notification.create(payload);
                }

                res.status(201).json({'success':'true','message':'message sent','last_message':last_message});
                return;

            }else{
                if((check_chat_permission[0].dataValues.permission == 1 || check_chat_permission[0].dataValues.permission == 0) && logged_in_user.userType == 'plaintiff'){
                // if((check_chat_permission[0].dataValues.permission == 1 || check_chat_permission[0].dataValues.permission == 0) && role == 'plaintiff'){
                    console.log(`${logged_in_user.userId} : ${receiver_id}`);
                    const upd = await ChatPermission.update({
                        permission:'1'
                    },    
                    {
                        where:{
                            receiver_id:logged_in_user.userId,
                            sender_id:receiver_id
                        }
                    });
                    console.log('updated');
                    console.log(upd);
                    let last_record = await Chat.create(payload);

                    last_message.id = last_record.id;
                    last_message.sender_status = last_record.sender_status;
                    last_message.receiver_status = last_record.receiver_status;
                    last_message.createdAt = last_record.createdAt;

                    let check_notification_settings = await NotificationSetting.findOne({
                        where:{
                            notifiable_id:receiver_id
                        }
                    });
                    
                    if(check_notification_settings.receive_chat_notification == 1){
    
                        let case_data = {
                            'title': `You've received a Chat Notification`,
                            'details': `A user want's to chat with you`,
                            // 'link': `case-detail/${get_case_litigation_bid_details.case_id}`
                        }
        
                        let payload = {
                            'notifiable_id':receiver_id,
                            'data':JSON.stringify(case_data),
                            'type':'receive_chat_notification'
                        }
        
                        await Notification.create(payload);
                    }

                    res.status(201).json({'success':'true','message':'message sent','last_message':last_message});
                    return;

                }else{

                    if(check_chat_permission[0].dataValues.permission == 1){
                        let last_record = await Chat.create(payload);

                        last_message.id = last_record.id;
                        last_message.sender_status = last_record.sender_status;
                        last_message.receiver_status = last_record.receiver_status;
                        last_message.createdAt = last_record.createdAt;

                        let check_notification_settings = await NotificationSetting.findOne({
                            where:{
                                notifiable_id:receiver_id
                            }
                        });
                        
                        if(check_notification_settings.receive_chat_notification == 1){
        
                            let case_data = {
                                'title': `You've received a Chat Notification`,
                                'details': `A user want's to chat with you`,
                                // 'link': `case-detail/${get_case_litigation_bid_details.case_id}`
                            }
            
                            let payload = {
                                'notifiable_id':receiver_id,
                                'data':JSON.stringify(case_data),
                                'type':'receive_chat_notification'
                            }
            
                            await Notification.create(payload);
                        }

                        res.status(201).json({'success':'true','message':'message sent','last_message':last_message});
                        return;
                        
                    }else{
                        user_errors.chat_message = ['you are not permitted to send message again']
                        res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                        return;
                    }

                }
            }

        } catch (error) {
            user_errors = error.message;
            res.status(422).json({'success':'false','message':'exception error','errors':[user_errors]});
            return;
        }
    },

    // This function will be removed
    // listChatUsersOriginal: async (req,res) => {
    //     let user_errors = {};
    //     try {
            
    //         let logged_in_user = null;            
    //         logged_in_user = decodeJwtToken(req,res);
            
    //         let get_all_users = await ChatUser.findAll({
    //             where:{
    //                 [Op.or]:[
    //                     {sender_id:logged_in_user.userId},
    //                     {receiver_id:logged_in_user.userId}
    //                 ],
                    
    //                 [Op.not]:[
    //                     {current_user:logged_in_user.userId}
    //                 ]
    //             },
    //             include:[
    //                 {
    //                     model:Users,
    //                     attributes:{
    //                         exclude:['password']
    //                     }
    //                 },
    //                 {
    //                     model: UserProfileDetail,
    //                     attributes:{
    //                         exclude:[
    //                             "id",
    //                             "first_name",
    //                             "middle_name",
    //                             "last_name",
    //                             "about",
    //                             "dob",
    //                             "gender",
    //                             "ethnicity",
    //                             "marital_status",
    //                             "firm_name",
    //                             "firm_address",
    //                             "firm_phone_number",
    //                             "firm_email",
    //                             "bar_addmitance_date",
    //                             "bar_certificate",
    //                             "url",
    //                             "street",
    //                             "house",
    //                             "city",
    //                             "state",
    //                             "zip_code",
    //                             "country_region",
    //                             "id_type",
    //                             "id_front",
    //                             "id_back",
    //                             "phone_number",
    //                             "occupation",
    //                             "employer",
    //                             "profile_completion_percentage",
    //                             "user_id",
    //                             "createdAt",
    //                             "updatedAt",
    //                         ]
    //                     }
    //                 },
    //                 {
    //                     model:Chat,
    //                     limit:1,
    //                     order:[
    //                         ['id','desc']
    //                     ],
    //                 }
    //             ]
    //         });

    //         res.status(200).json({'success':'true','data':get_all_users});
    //         return

    //     } catch (error) {
    //         user_errors = error.message;
    //         res.status(422).json({'success':'false','message':'exception error','errors':[user_errors]});
    //         return;
    //     }
    // },

    listChatWithSingleUser: async (req,res) => {
        let user_errors = {};
        try {
            
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            
            let get_all_messages = await Chat.findAll({
                where:{
                    [Op.or]:[
                        {sender_id:logged_in_user.userId},
                        {receiver_id:logged_in_user.userId}
                    ]
                },
                include:[
                    {
                        model:Users
                    }
                ]
            });
            res.status(200).json({'success':'true','data':get_all_messages});
            
        } catch (error) {
            user_errors = error.message;
            res.status(422).json({'success':'false','message':'exception error','errors':[user_errors]});
            return;
        }
    },

    markAsRead: async (req,res) => {
        let user_errors = {};
        
        try {
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            const {sender_id,id} = req.body;
            
            if(validator.isEmpty(sender_id)){
                user_errors = ['receiver id is missing'];
            }

            if(validator.isEmpty(id)){
                user_errors = ['message id is missing'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':[user_errors]});
                return;    
            }

            const read_status = await Chat.update({
                receiver_status:'1',
            },{
                where:{
                    // receiver_id:logged_in_user.userId,
                    sender_id:req.body.sender_id,
                    id:req.body.id
                }
            });

            if(!read_status){
                user_errors = error.message;
                res.status(422).json({'success':'false','message':'exception error','errors':[user_errors]});
                return;    
            }

            const last_read_status = await Chat.findOne({
                where:{
                    // receiver_id:logged_in_user.userId,
                    sender_id:req.body.sender_id,
                    id:req.body.id
                },
            });

            res.status(200).json({'success':'true','data':last_read_status});
            return;    

        } catch (error) {
            user_errors = error.message;
            res.status(422).json({'success':'false','message':'exception error','errors':[user_errors]});
            return;
        }
    },

    oneToOneChat: async (req,res) => {
        let user_errors = {};
        try {
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);

            const chat_result = await sequelize.query(`SELECT * FROM chats AS chats WHERE (chats.sender_id = ${logged_in_user.userId} AND chats.receiver_id = ${req.body.receiver_id}) OR (chats.sender_id = ${req.body.receiver_id} AND chats.receiver_id = ${logged_in_user.userId})`)
            const current_user_details = await Users.findOne({
                where:{
                    id:req.body.receiver_id
                },
                include:[
                    {
                        model:UserProfileDetail
                    }
                ]
            })
            res.status(200).json({'success':'true','data':chat_result[0],'user_details':current_user_details});
            return;
        } catch (error) {
            user_errors = error.message;
            res.status(422).json({'success':'false','message':'exception error','errors':[user_errors]});
            return;
        }
    },

    listChatUsersOriginal: async (req,res) => {
        let user_errors = {};
        let logged_in_user = null;            
        logged_in_user = decodeJwtToken(req,res);

        try {
            let users = await ChatUser.findAll({
                where:{
                    receiver_id:logged_in_user.userId
                },
                // where:{
                //     [Op.or]:[
                //         {receiver_id:logged_in_user.userId},
                //         {sender_id:logged_in_user.userId}
                //     ]
                // },
                include:[
                    {
                        model:Users,
                        attributes:{
                            exclude:['password']
                        }
                    },
                    {
                        model: UserProfileDetail,
                        attributes:{
                            exclude:[
                                "id",
                                "first_name",
                                "middle_name",
                                "last_name",
                                "about",
                                "dob",
                                "gender",
                                "ethnicity",
                                "marital_status",
                                "firm_name",
                                "firm_address",
                                "firm_phone_number",
                                "firm_email",
                                "bar_addmitance_date",
                                "bar_certificate",
                                "url",
                                "street",
                                "house",
                                "city",
                                "state",
                                "zip_code",
                                "country_region",
                                "id_type",
                                "id_front",
                                "id_back",
                                "phone_number",
                                "occupation",
                                "employer",
                                "profile_completion_percentage",
                                "user_id",
                                "createdAt",
                                "updatedAt",
                            ]
                        }
                    },
                    {
                        model:Chat,
                        limit:1,
                        order:[
                            ['id','desc']
                        ],
                    }
                ]
            });

            res.status(200).json({'success':'true','data':users});
            return;
        } catch (error) {
            user_errors = error.message;
            res.status(422).json({'success':'false','message':'exception error','errors':[user_errors]});
            return;
        }
    },

    listChatUsers: async (req,res) => {
        let user_errors = {};
        let logged_in_user = null;            
        logged_in_user = decodeJwtToken(req,res);

        try {

            // let users = await sequelize.query(`SELECT * FROM chat_users INNER JOIN users ON chat_users.sender_id = users.id INNER JOIN user_profile_details as user_profile_details ON user_profile_details.user_id = chat_users.sender_id INNER JOIN chats ON chats.sender_id = chat_users.sender_id WHERE chat_users.receiver_id = ${logged_in_user.userId}`);
            let users = await ChatUser.findAll({
                where:{
                    // [Op.or]:[
                    //     {receiver_id:logged_in_user.userId},
                    //     {sender_id:logged_in_user.userId}
                    // ]
                    receiver_id:logged_in_user.userId
                },
                include:[
                    {
                        model:Users,
                        attributes:{
                            exclude:['password']
                        }
                    },
                    {
                        model: UserProfileDetail,
                        attributes:{
                            exclude:[
                                "id",
                                "first_name",
                                "middle_name",
                                "last_name",
                                "about",
                                "dob",
                                "gender",
                                "ethnicity",
                                "marital_status",
                                "firm_name",
                                "firm_address",
                                "firm_phone_number",
                                "firm_email",
                                "bar_addmitance_date",
                                "bar_certificate",
                                "url",
                                "street",
                                "house",
                                "city",
                                "state",
                                "zip_code",
                                "country_region",
                                "id_type",
                                "id_front",
                                "id_back",
                                "phone_number",
                                "occupation",
                                "employer",
                                "profile_completion_percentage",
                                "user_id",
                                "createdAt",
                                "updatedAt",
                            ]
                        }
                    },
                    {
                        model:Chat,
                        // where:{
                        //     receiver_status:'0'
                        // },
                        attributes:{
                            exclude:[
                                "id",
                                "message",
                                "media_file",
                                "file_name",
                                "mime_type",
                                "file_size",
                                "sender_id",
                                "receiver_id",
                                "sender_status",
                                "createdAt",
                                "updatedAt"
                            ]
                        }
                        
                    }
                ],
                order:[
                    ['id','desc']
                ],
            });

            let message_count = null;
            message_count = await Chat.count({
                where:{
                    receiver_id:logged_in_user.userId,
                    receiver_status:0
                },
            });

            users = users;
            res.status(200).json({'success':'true','data':users});
            return;
        } catch (error) {
            user_errors = error.message;
            res.status(422).json({'success':'false','message':'exception error','errors':[user_errors]});
            return;
        }
    },

    listLastChat: async (req,res) => {
        let user_errors = {};
        let logged_in_user = null;            
        logged_in_user = decodeJwtToken(req,res);
        try {
            let chat_result = await Chat.findAll({
                where: {
                    [Op.or]:[
                        {sender_id:logged_in_user.userId},
                        {receiver_id:logged_in_user.userId}
                    ]
                },
                limit:1,
                order:[
                    ['id','DESC']
                ]
            });

            res.status(200).json(chat_result);
            return;
        } catch (error) {
            user_errors = error.message;
            res.status(422).json({'success':'false','message':'exception error','errors':[user_errors]});
            return;
        }
    }
}