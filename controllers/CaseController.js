import validator from "validator";
import fs from 'fs';
import db from "../models/config.js";
import PDFDocument from 'pdfkit';
import pkg from 'pdfkit';
import { Op } from 'sequelize';
const { path } = pkg;
import node_path from "path";
import CaseNotification from '../notifications/new-case-notification.js'
import decodeJwtToken from '../utils/decode-jwt-token.js';
import checkEligibility from "../utils/check-eligibility.js";
import checkAvailability from '../utils/check-availablity.js';

import { count } from "console";
import dayjs from "dayjs";

const sequelize = db.sequelize;
const dir_path = 'public/';
const UserCase = db.UserCase;
const CaseActivity = db.CaseActivity;
const CaseDocument = db.CaseDocument;
const Users = db.Users;
const UserProfileDetail = db.UserProfileDetail;
const CaseFaq = db.CaseFaq;
const CaseLitigationFirmBid = db.CaseLitigationFirmBid;
const CompoundType = db.CompoundType;
const Category = db.Category;
const NotificationSetting = db.NotificationSetting;
const LawyerAssignedCase = db.LawyerAssignedCase;
const ProfileCaseCreationTime = db.ProfileCaseCreationTime;
const CaseNDA = db.CaseNDA;
const CaseFavourite = db.CaseFavourite;

export default {

    newCaseStep1: async (req,res) => {
        try {
            let user_errors = {};
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            
            let date_time_object = new Date();
            let month = date_time_object.getMonth()+1;

            const {title, details, case_poster_id, financing_type, category_id} = req.body;

            let check_pending_status = await Users.findOne({
                where:{
                    id:logged_in_user.userId
                }
            });
            
            // console.log(check_pending_status.dataValues.status);
            // return;
            const perc = await checkEligibility.checkProfilePercentage(req,res);
            if(logged_in_user.userType == 'lawyer'){
                if(perc[0] < 100 || perc[1] < 100 || perc[2] < 100 || perc[3] < 100){
                    user_errors.publish_error = ['your case can not be posted with incomplete profile'];
                    res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                    return;
                }else if(check_pending_status.dataValues.status == 'pending'){
                    user_errors.pending_profile_status = ['your profile is pending, please contact admin@marketcase.com'];
                    res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                    return;
                }
            }else if(logged_in_user.userType == 'litigation_firm'){
                if(perc[0] < 100 || perc[1] < 100 || perc[2] < 100 || perc[3] < 100){
                    user_errors.publish_error = ['your case can not be posted with incomplete profile'];
                    res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                    return;
                }else if(check_pending_status.dataValues.status == 'pending'){
                    user_errors.pending_profile_status = ['your profile is pending, please contact admin@marketcase.com'];
                    res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                    return;
                }
            }else{
                if(perc[0] < 100 || perc[1] < 100 || perc[3] < 85){
                    user_errors.publish_error = ['your case can not be posted with incomplete profile'];
                    res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                    return;
                }
            }

            if(validator.isEmpty(title)){
                user_errors.title = ['title is required'];
            }

            if(validator.isEmpty(details)){
                user_errors.description = ['description is required'];
            }

            if(validator.isEmpty(category_id)){
                user_errors.category_id = ['category id is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            const payload = {
                title:title,
                details:details,
                case_poster_id:logged_in_user.userId,
                category_id:category_id,
                // financing_type:'New',
                financing_type:financing_type,
                reg_month:month
            }

            const qResult = await UserCase.create(payload);
            if(!qResult){
                user_errors.db_error = ['something went wrong, case details could not be inserted'];
                res.status(422).json({'success':'false','message':'error occurred','errors':errors});
                return;
            }

            await CaseActivity.create({
                activity_date:Date.now(),
                // activity_details:'You have submitted a case',
                activity_details:'A case has been submitted',
                case_id:qResult.id,
                user_id:logged_in_user.userId,
                activity_type:'update_case_status'
            });

            // Case Directory
            fs.mkdir(dir_path+logged_in_user.userId+'/case_documents/'+qResult.id,
            { recursive: true },
            (err) => {
                if (err) {
                    return console.error(err);
                }
            });

            // returns case ID in response for next step
            res.status(200).json({'success':'true','data':qResult.id});
            return;
        
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    updateCaseStep1: async (req,res) => {
        
        try {
            let user_errors = {};
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            const {title, details, incident_nature, warning_labels, witnesses, medical_attention, evidence, case_poster_id, category_id, email, case_id} = req.body;

            if(validator.isEmpty(title)){
                user_errors.title=['title is required'];
            }

            if(validator.isEmpty(details)){
                user_errors.description=['description is required'];
            }

            if(validator.isEmpty(category_id)){
                user_errors.category_id=['category id is required'];
            }

            if(validator.isEmpty(case_id)){
                user_errors.case_id=['case id is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            const payload = {
                title:title,
                details:details,
                incident_nature:incident_nature,
                warning_labels:warning_labels,
                witnesses:witnesses,
                medical_attention:medical_attention,
                evidence:evidence,
                // case_poster_id:case_poster_id,
                case_poster_id:logged_in_user.userId,
                category_id:category_id
            }

            const qResult = await UserCase.update(payload,{
                where:{
                    id:case_id
                }
            });

            if(!qResult){
                user_errors.db_error = ['something went wrong, case details could not be inserted'];
                res.status(500).json({'success':'false','message':'error occurred','errors':errors});
                return;
            }

            res.status(200).json({'success':'true','message':'case details updated'});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    newCaseStep2: async (req,res) => {

        try {
            let user_errors = {};
            const {case_id, comments, case_documents } = req.body;
            
            if(req.files){
                const docs_length = req.files.length;
                if(case_documents){
                    user_errors.case_documents = ['case document(s) is required'];
                }else if(docs_length == 0){
                    user_errors.case_documents = ['case document(s) is required'];
                }
            }

            if(!req.body.document_category_id){
                user_errors.case_documents = ['document category is required'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            if(req.body.document_category_id.length <= 0){
                user_errors.case_documents = ['document category is required'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            const files = req.files;
            const multi_docs_payload = [];
            let size_name = null;
            
            let cnt = 0;
            files.forEach((element) => {
                if(!req.body.document_category_id[cnt]){
                    user_errors.category_id = ['please select category ids for all case documents'];
                    res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                    return;
                }

                if(Math.round(element.size / 1024) <= 1024){
                    size_name = 'kb';
                }
                
                if(Math.round(element.size / 1024) > 1024){
                    size_name = 'mb';
                }

                const docs_names = element.path; 
                const docs_mimetype = element.mimetype;
                const docs_size = `${Math.round(element.size/1024)}${size_name}`; // new
                const docs_name = element.filename; // new
                const docs_payload = {
                    'comments' : comments[cnt],
                    'document_link' : docs_names,
                    'document_name' : docs_name, // new
                    'document_type' : docs_mimetype,
                    'document_size' : docs_size, // new
                    'case_id' : case_id,
                    'document_category_id':req.body.document_category_id[cnt],
                }   
                cnt++;
                multi_docs_payload.push(docs_payload);
            });

            let qResult = null
            if(req.body.from == 'case'){
                await CaseDocument.destroy({
                    where:{
                        'case_id' : case_id,
                    }
                });
                qResult = await CaseDocument.bulkCreate(multi_docs_payload,{return: true});
            }else{
                qResult = await CaseDocument.bulkCreate(multi_docs_payload,{return: true});
            }
            
            if(qResult){
                CaseNotification.CaseDocumentNotification(case_id,res);
            }
            
            if(qResult.length <= 0){
                user_errors.document = ['documents could not be added'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});    
                return
            }

            res.status(200).json({'success':'true','message':'documents added'});   
            return; 

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    updateCaseStep2: async (req,res) => {
        let user_errors = {};
        try {

            if(req.files){
                    if(req.files.length <= 0){
                    user_errors.case_documents = ['case document(s) is required'];
                    res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                    return
                }
            }

            const case_files = req.files;
            const docs_names = case_files[0].path; 
            const {rec_id, comments, document_category_id} = req.body;
                
            const docs_payload = {
                'document_link' : docs_names,
                'comments' : comments,
                'document_category_id': document_category_id   
            }
            const qResult = await CaseDocument.update(docs_payload,
                {
                    where: {
                        id:rec_id
                    }
                }
            );
            
            if(qResult.length <= 0){
                res.status(422).json({'success':'false','message':'documents could not be updated'});    
                 return;
            }
            res.status(200).json({'success':'true','message':'documents updated'});  
            return;  

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    // This function will also  be used for updation of third step bcoz both need to update the record
    newCaseStep3: async (req,res) => {
        let user_errors = {};
        try {
            const { bid_duration, amount_required, much_possible_money, case_id} = req.body;
            let req_amt = parseInt(amount_required) // adding this variable in order to convert variable data type to integer for checking negative / positive validation             

            if(validator.isEmpty(bid_duration)){
                user_errors.auction_period = ['please select auction period'];
            }

            if(validator.isEmpty(amount_required)){
                user_errors.amount = ['please provide required amount'];
            }

            if(amount_required == 0){
                user_errors.amount = ['required amount should be greater than zero'];
            }

            if(Math.sign(req_amt) == -1){
                user_errors.amount_required = ['required amount must be greater than zero'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            const newDateTime = new Date(new Date().getTime() + bid_duration*24*60*60*1000);
            let newDate = (Date.now() + bid_duration*24*60*60*1000);
            newDate = newDate;
            // console.log('new',newDate);
            // return;
            let payload = {
                'bid_duration_date' : newDate,
                'bid_duration_date_time' : newDateTime,
                'bid_duration' : bid_duration,
                'amount_required' : amount_required,
                'much_possible_money' : much_possible_money,
            }
            await UserCase.update(payload,{
                where:{
                    'id':case_id
                }
            }).then((response)=>{
                res.status(200).json({'success':'true','message':'record added'});
                return;
            }).catch((error)=>{
                res.status(422).json({'success':'false','message':'record could not be added'});
                return;
            });

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    // ID Upload
    newCaseStep4: async (req,res) => {

        try {
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            let user_errors = {};
            if(req.body.id_type){
                if(req.body.id_type == "passport"){

                    if(req.files){
                        if(req.files.length >= 1){
                            if(req.files[0].fieldname != 'id_front'){
                                user_errors.id_front = ['please add passport front side'];
                                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                                return;
                            }
                        }

                        if(req.files.length <= 0){
                            user_errors.id_front = ['please add passport front side'];
                            res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                            return;
                        }
                    }else{
                        user_errors.id_front = ['please add passport front side'];
                        res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                        return;
                    }

                    let id_front_name = req.files[0].path.replace('public\\','');
                    id_front_name = id_front_name.replaceAll('\\','/');

                    await UserProfileDetail.update({
                        id_type:req.body.id_type,
                        id_front:id_front_name,
                        id_back:''
                    },{
                        where:{
                            user_id:req.body.user_id
                        }
                    });

                }else{

                    if(req.files){
                        if(req.files.length >= 1){
                            if(req.files[0].fieldname != 'id_front'){
                                user_errors.id_front = ['front sides of the id is required'];
                            }
                            
                            const check_back_side_id = req.files.filter(element =>{
                                if(element.fieldname.includes('id_back')){
                                    return true;
                                }
                            });

                            if(check_back_side_id.length <= 0){
                                user_errors.id_back = ['back side of the id is required'];
                            }

                            if(Object.keys(user_errors).length > 0){
                                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                                return;
                            }
                        }else{
                            user_errors.id_front = ['front sides of the id is required'];
                            user_errors.id_back = ['back side of the id is required'];

                            if(Object.keys(user_errors).length > 0){
                                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                                return;
                            }

                        }
                    }else{
                        user_errors.id_front = ['please add driving licence'];
                        res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                        return;
                    }

                    let id_front_name = req.files[0].path.replace('public\\','');
                    id_front_name = id_front_name.replaceAll('\\','/');

                    let id_back_name = req.files[1].path.replace('public\\','');
                    id_back_name = id_back_name.replaceAll('\\','/');
                    
                    await UserProfileDetail.update({
                        id_type:req.body.id_type,
                        
                        id_front:id_front_name,
                        id_back:id_back_name,
                        
                    },{
                        where:{
                            user_id:req.body.user_id
                        }
                    });   
                }
            }

            let new_total_profile_percentage = 15;
            new_total_profile_percentage += req.body.total_profile_percentage;

            
            if(new_total_profile_percentage < 100){
                // if(req.body.total_profile_percentage < 100){
                user_errors.incomplete_profile = [`your profile is ${req.body.total_profile_percentage}%, it must be 100% completed to submit a case`];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            if(logged_in_user.userType == 'plaintiff'){
                if(checkAvailability.checkCaseAvailability != true){
                    let to_time = new Date(new Date().getTime());
                    to_time = to_time.toString();
                    await ProfileCaseCreationTime.update({
                        to_time:to_time
                    },{
                        where:{
                            user_id:logged_in_user.userId
                        }
                    });
                }
            }

            res.status(200).json({'success':'true','message':'profile updated'});
            return;
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    // Agreement
    newCaseStep5: async (req,res) => {
        let user_errors = {};
        let new_signature_image = "";
        try {
            const { case_id, case_poster_id, agreement_date, agreement_content } = req.body;

            if(validator.isEmpty(case_id)){
                user_errors.case_id = ['case id is required'];
            }

            if(validator.isEmpty(case_poster_id)){
                user_errors.case_poster_id = ['case poster id is required'];
            }

            if(validator.isEmpty(agreement_date)){
                user_errors.agreement_date = ['agreement date is required'];
            }

            if(validator.isEmpty(agreement_content)){
                user_errors.agreement_content = ['agreement content is required'];
            }

            if(req.files.length <= 0){
                user_errors.agreement_signature = ['agreement signature is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'true','message':'error occurred','errors':user_errors});
                return;
            }
            
            let signature_image = req.files[0].path.replace('public\\','');
            new_signature_image = signature_image.replaceAll('\\','/');

            let mc_plaintiff_agreement_doc = req.files[1] && req.files[1].path

            // Create a agreement document between plaintiff and MC
            const doc = new PDFDocument();
            let path1 = node_path.resolve(`./public/${case_poster_id}/case_documents/${case_id}/palintiff_mc_agreement.pdf`);
            doc.pipe(fs.createWriteStream(path1));

            let pdf_fonts = node_path.resolve('./public/fonts/New Aeonik Trials/aeoniktrial-regularitalic.otf')
            doc
            .font(pdf_fonts)
            .fontSize(12)
            .text(`${agreement_content}`, 100, 100);


            // Add another page
            // doc
            //   .font(pdf_fonts)
            //   .addPage()
            //   .fontSize(25)
            //   .text(agreement_content, 100, 100);

            // Finalize PDF file
            doc.end();

            let doc_path = `public/${case_poster_id}/case_documents/${case_id}/palintiff_mc_agreement.pdf`;
            const agreement_signature_result = await UserCase.update(
                {
                    // mc_agreement_doc:doc_path,
                    mc_agreement_doc:doc_path,
                    mc_agreement_signature:new_signature_image,
                    agreement_date:agreement_date,
                    mc_plaintiff_agreement_doc:mc_plaintiff_agreement_doc
                },
                {
                    where:{
                        id:case_id
                    }
                }
            );

            if(!agreement_signature_result){
                user_errors.db_error = ['signature can not be added in db']
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            res.status(200).json({'success':'true','message':'agreement recorded'});
            return;


        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    publishCase: async (req,res) => {
        let user_errors = {};
        try {

            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);

            if(!req.body.case_id){
                user_errors.case_id = ['case id is required'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            const perc = await checkEligibility.checkProfilePercentage(req,res);
            if(perc[0] != 100 || perc[1] != 100 || perc[2] != 100 || perc[3] != 100){
                user_errors.publish_error = ['your case can not be posted with incomplete profile'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            const date_instance = new Date();
            const cur_date = date_instance.getDate();
            const cur_month = date_instance.getMonth();
            const cur_year = date_instance.getFullYear();
            const cur_hour = date_instance.getHours();
            const cur_minutes = date_instance.getMinutes();
            const cur_seconds = date_instance.getSeconds();

            const case_published = await UserCase.update({
                'published':'1',
                'publish_date': `${cur_year}/${cur_month+1}/${cur_date} ${cur_hour}:${cur_minutes}:${cur_seconds}`
            },
            {
                where: {
                    id:req.body.case_id
                }
            });

            if(!case_published){
                user_errors.exception_error = [error.message]
                res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
                return;
            }

            // change notifiable id with LF' array object this id is the current user's id means plaintiff's id
            const get_lfs = await Users.findAll({
                where:{
                    user_type:'litigation_firm'
                }
            });

            let check_notification = null;
            for(let lfs of get_lfs){

                check_notification = await NotificationSetting.findAll({
                    where:{
                        notifiable_id:lfs.id,
                        receive_new_case_notification:'1'
                    }
                });
                // console.log(lfs.id);
            }


            if(check_notification){
                CaseNotification.sendNewCaseNotification(req.body.case_id,res);
            }
            
            res.status(200).json({'success':'true','message':'case published'});
            return;

            // .then((response)=>{
            //     CaseNotification.sendNewCaseNotification(req.body.case_id,res);
            //     res.status(200).json({'success':'true','message':'case published'});
            //     return;
            // }).catch((error)=>{
            //     user_errors.exception_error = [error.message]
            //     res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            //     return;
            // });

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    // for Case Activity Additional Details Button
    additionCaseDetails: async (req,res) => {
        try {
            // console.log(req.body);
            // return;
            let user_errors = {};
            const {additional_title, additional_details, case_id} = req.body;

            if(validator.isEmpty(additional_title)){
                user_errors.additional_title = ['additional title is required'];
            }

            if(additional_title.length >= 254){
                user_errors.additional_title = ['additional title must not more than 255 characters'];
            }

            if(validator.isEmpty(additional_details)){
                user_errors.additional_details = ['additional detail is required'];
            }

            if(additional_details.length <= 4){
                user_errors.additional_details = ['additional detail should be at least 5 characters long'];
            }

            if(validator.isEmpty(case_id)){
                user_errors.case_id = ['case id is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            let payload = {
                'additional_title' : additional_title,
                'additional_details' : additional_details
            }

            const upd_add_det = await UserCase.update(payload,{
                where:{
                    id:case_id
                }
            });

            if(!upd_add_det){
                user_errors.db_error = ['additional detail could not be updated'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return
            }

            res.status(200).json({'success':'true','message':'additional details updated'});
            return;


        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    listDraftCase: async (req,res) => {
        let user_errors = {};
        try {

            if(!req.body.user_id){
                user_errors.user_id = ['user id is required'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            await UserCase.findAll({
                where:{
                    case_poster_id:req.body.user_id,
                    published:'0'
                }
            }).then((response)=>{
                res.status(200).json({'success':'true','data':response});
                return;
            }).catch((error)=>{
                user_errors.exception_error = [error.message]
                res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
                return;
            });
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    // Faq Section
    addNewCaseQuestion: async (req,res) => {
        let user_errors = {};
        try {
            const {question, answer, case_id, user_id} = req.body;

            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            let check_pending_status = await Users.findOne({
                where:{
                    id:logged_in_user.userId
                }
            });
            
            if(check_pending_status.dataValues.status == 'pending' && logged_in_user.userType != 'plaintiff'){
                user_errors.pending_profile_status = ['your profile is pending, please contact admin@marketcase.com'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            if(validator.isEmpty(case_id)){
                user_errors.case_id = ['case id is required'];
            }

            if(validator.isEmpty(user_id)){
                user_errors.user_id = ['user id is required'];
            }

            if(validator.isEmpty(question)){
                user_errors.question = ['question is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            const qResult = await CaseFaq.create(req.body);
            if(!qResult){
                user_errors.db_error = ['question can not be added'];
                res.status(500).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }


            // Getting Plaintiif Details on Case ID
            const get_plaintiff_id = await UserCase.findOne({
                where:{
                    id:case_id
                }
            });
            

            let check_notification = null;
            check_notification = await NotificationSetting.findOne({
                where:{
                    notifiable_id:get_plaintiff_id.dataValues.case_poster_id,
                    new_question_notification:'1'
                }
            });

            let req_obj_plaintiff = {
                'notifiable_id':get_plaintiff_id.dataValues.case_poster_id,
                'case_id':req.body.case_id,
                'logged_in_user':logged_in_user.userId
            }

            
            if(check_notification){
                CaseNotification.newFAQNotification(req_obj_plaintiff,res);
            }

            // LF Notifications if LF Favourite that case or Bid on that case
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
            //                 // console.log(lf_bid_obj.user_id);
            //                 let check_lf_bid_notification = null;
            //                 check_lf_bid_notification = await NotificationSetting.findOne({
            //                     where:{
            //                         notifiable_id:lf_bid_obj.user_id,
            //                         new_question_notification:'1'
            //                     }
            //                 });
        
            //                 let req_obj_lf = {
            //                     'notifiable_id':lf_bid_obj.user_id,
            //                     'case_id':req.body.case_id
            //                 }
                            
            //                 if(check_lf_bid_notification){
            //                     CaseNotification.newFAQNotification(req_obj_lf,res);
            //                 }
            //             }
            //         }
            //     }
            // }



            res.status(201).json({'success':'true','message':'FAQ added'});
            return;


        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    listCaseSingleQuestion: async (req,res) => {
        let user_errors = {};
        try {

            const {faq_id} = req.body;

            if(validator.isEmpty(faq_id)){
                user_errors.faq_id = ['question id is required'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            const qResult = await CaseFaq.findOne({
                where:{
                    id:faq_id
                }
            });

            if(!qResult){
                user_errors.db_error = ['no data found'];
                res.status(500).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            res.status(201).json({'success':'true','data':qResult});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    updateFaqById: async (req,res) => {
        let user_errors = {};
        try {
            
            const { faq_id, question, answer } = req.body;

            if(validator.isEmpty(faq_id)){
                user_errors.faq_id = ['FAQ id is required'];
            }

            if(validator.isEmpty(question) && validator.isEmpty(answer)){
                user_errors.question = ['please provide question or answer, both can not be empty'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            let update_faq_payload = {
                question:question,
                answer:answer    
            }

            let update_faq_result = CaseFaq.update(update_faq_payload,{
                where:{
                    id:faq_id
                }
            });

            if(!update_faq_result){
                user_errors.db_error = ['faq could not be updated'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            res.status(200).json({'success':'true','message':'faq updated'});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }  
    },

    deleteFaqById: async (req,res) => {
        let user_errors = {};
        try {
            
            const { faq_id } = req.body;

            if(validator.isEmpty(faq_id)){
                user_errors.faq_id = ['faq id is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'true','message':'error occurred','errors':user_errors});
                return;
            }

            let delete_faq_result = await CaseFaq.destroy({
                where:{
                    id:faq_id
                }
            });

            if(!delete_faq_result){
                user_errors.db_error = ['faq could not be deleted'];
                res.status(200).json({'success':'false','message':'error occurred','errors':user_errors});
                return;    
            }

            res.status(200).json({'success':'true','message':'faq deleted'});
            return;
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },


    listFAQsByCase: async (req,res) => {
        try {
            
            const { case_id } = req.body;

            let faq_by_case_result = await CaseFaq.findAll({
                where:{
                    case_id:case_id
                }
            });
                
            res.status(200).json({'success':'true','data':faq_by_case_result});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    // User Cases with Filters for LF 
    listUserCases: async (req,res) => {

        try {
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            let where_clause = [];
            let date_now = Date.now(); // this is being used for query filter
            let case_ids = [];
            let fav_case_ids = [];

            // if(validator.isEmpty(req.body.offset)){
            //     user_errors.offset = ['offset is required for pagination'];
            // }
            
            // if(validator.isEmpty(req.body.limit)){
            //     user_errors.limit = ['limit is required for pagination'];
            // }

            // const offset1 = parseInt(req.body.offset);
            // const limit = parseInt(req.body.limit);
            let all_categories = [];
            let list_categories = await Category.findAll({attributes:['id']});
            for(let category of list_categories){
                all_categories.push(category.id);
            }
            // res.status(200).json(all_categories);
            // return;

            const lf_bid_recs = await CaseLitigationFirmBid.findAll({
                where:{
                    user_id:logged_in_user.userId
                }
            });

            const lf_bid_fav = await CaseFavourite.findAll({
                where:{
                    user_id:logged_in_user.userId
                }
            });
            
            if(lf_bid_recs.length > 0){
                
                for(let items of lf_bid_recs){
                    case_ids.push(items.case_id);            
                } // for of

                for(let fav_items of lf_bid_fav){
                //    fav_case_ids.push(fav_items.case_id);            
                   case_ids.push(fav_items.case_id);            
                } // for of

                // res.status(200).json(case_ids);
                // return;

                // console.log(case_ids);
                // return;
                
                where_clause = {
                    id:{[Op.not]:case_ids}, // If any lawyer has already bid on the case will not be displayed to that LF
                    // id:{[Op.not]:fav_case_ids},
                    published:'1',
                    case_status:req.body.status,
                    category_id:(req.body.case_type ? req.body.case_type : all_categories),
                    financing_type:(req.body.financing_type ? req.body.financing_type : ['New','Sell a Claim']),
                    bid_duration_date:{
                        [Op.gte]:`${date_now}`
                    },
                    active:'1',
                    [Op.not]:[
                        {case_poster_id:logged_in_user.userId}
                    ]
                }
            }else{
                where_clause = {
                    published:'1',
                    case_status:req.body.status,
                    category_id:(req.body.case_type ? req.body.case_type : all_categories),
                    financing_type:(req.body.financing_type ? req.body.financing_type : ['New','Sell a Claim']),
                    bid_duration_date:{
                        [Op.gte]:`${date_now}`
                    },
                    active:'1',
                    [Op.not]:[
                        {case_poster_id:logged_in_user.userId}
                    ]
                }
            }

            let sort_funding = null;
            sort_funding = (req.body.sort_funding ? req.body.sort_funding : 'ASC');
            
            let sort_remaining_time = null;
            sort_remaining_time = (req.body.sort_remaining_time ? req.body.sort_remaining_time : 'ASC');

            let avilable_cases_for_bid = await UserCase.findAll({
                where:where_clause,
                include:[
                    {
                        model:Users,
                        attributes:{
                            exclude:['password','verification_code','createdAt','updatedAt']
                        }
                    },
                    {
                        model:UserProfileDetail
                    },
                    {
                        model:CaseLitigationFirmBid
                    },
                ],
                order:[
                    ['amount_required',sort_funding],
                    ['bid_duration_date',sort_remaining_time]
                ]
                // offset:offset1,
                // limit:limit
            })

            const page_no = 0;
            const no_of_records_per_page = req.body.limit;
            const offset = (page_no-1) * no_of_records_per_page; 
            const response = await UserCase.count({
                where:where_clause
            });

            const total_pages = Math.ceil(response / no_of_records_per_page);

            res.status(200).json({'success':'true','data':avilable_cases_for_bid,'total_pages':total_pages});

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    listSingleUserCases: async (req,res) => {
        let user_errors = {};
        try {
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);

            let qResult = await UserCase.findAll({
                order:[
                    ['id','desc']
                ],
                where:{
                    case_poster_id:logged_in_user.userId,
                    published:'1'
                },

                include:[
                    {
                        model:Users,
                        attributes:{
                            exclude:['password','verification_code','createdAt','updatedAt']
                        }
                    },
                    {
                        model:CaseDocument,
                        attributes:{
                            exclude:['createdAt','updatedAt']
                        }
                    },
                    {
                        model:CaseLitigationFirmBid,
                    },
                    {
                        model:CaseFaq
                    }
                ]
            })
            
            if(!qResult){
                res.status(422).json({'success':'false','message':'records could not be retrieved'});
                return;
            }

            res.status(200).json({'success':'true','data':qResult});
            return;
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;   
        }
        
    },

    listSingleCase: async (req,res) => {
        try {
            
            let qResult = await UserCase.findOne({
                where:{
                    id:req.params.case_id,
                    published:'1'
                },

                include:[
                    {
                        model:Users,
                        attributes:{
                            exclude:['password','verification_code','createdAt','updatedAt']
                        }
                    },
                    {
                        model:CaseDocument
                    },
                    {
                        model:CaseLitigationFirmBid,
                    }
                ]
            });

            res.status(200).json({'success':'true','data':qResult});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    listSingleCaseWithActivity: async (req,res) => {
        
        try {
            
            let qResult = await UserCase.findOne({
                where:{
                    id:req.body.case_id,
                    published:'1'
                },

                include:[
                    {
                        model:Users,
                        attributes:{
                            exclude:['password','verification_code','createdAt','updatedAt']
                        }
                    },
                    {
                        model:CaseDocument
                    },
                    {
                        model:CaseActivity
                    },
                    {
                        model:CaseLitigationFirmBid,
                    },
                    {
                        model:CaseFaq
                    }
                ]
            });

            res.status(200).json({'success':'true','data':qResult});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    listSingleCaseByCaseId: async (req,res) => {
        
        try {
            let get_lf_details = null;
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            let include_models = null
            let check_lf_case_assigned = await CaseLitigationFirmBid.findOne({
                where:{
                    case_id:req.body.case_id,
                    [Op.or]:[
                        {user_id:logged_in_user.userId},
                        {plaintiff_id:logged_in_user.userId}
                    ],
                    // user_id:logged_in_user.userId,
                    status:'accept'
                }
            });

            let check_lawyer_case_assigned = await LawyerAssignedCase.findOne({
                where:{
                    case_id:req.body.case_id,
                    [Op.or]:[
                        {lawyer_id:logged_in_user.userId},
                        {plaintiff_id:logged_in_user.userId}
                    ]
                }
            });

            let check_plaintiff_case = await UserCase.findOne({
                where:{
                    id:req.body.case_id,
                    case_poster_id:logged_in_user.userId
                }
            });


            if(check_lf_case_assigned || check_lawyer_case_assigned || check_plaintiff_case){
                include_models = [
                    {
                        model:Users,
                        attributes:{
                            exclude:['password','verification_code','createdAt','updatedAt']
                        }
                    },
                    {
                        model:UserProfileDetail
                    },
                    {
                        model:CaseDocument
                    },
                    {
                        model:CaseLitigationFirmBid,
                    },
                    {
                        model:CaseFaq
                    }
                ]
            }else{
                include_models = [
                    {
                        model:Users,
                        attributes:{
                            exclude:['password','verification_code','createdAt','updatedAt']
                        }
                    },
                    {
                        model:UserProfileDetail
                    },
                    {
                        model:CaseLitigationFirmBid,
                    },
                    {
                        model:CaseFaq
                    }
                ]
            }

            let qResult = await UserCase.findOne({
                where:{
                    id:req.body.case_id
                },
                include:include_models

                
                // include:[
                //     {
                //         model:Users,
                //         attributes:{
                //             exclude:['password','verification_code','createdAt','updatedAt']
                //         }
                //     },
                //     {
                //         model:UserProfileDetail
                //     },
                //     {
                //         model:CaseDocument
                //     },
                //     {
                //         model:CaseLitigationFirmBid,
                //     },
                //     {
                //         model:CaseFaq
                //     }
                // ]
            });

            const list_assigned_lawyer = await LawyerAssignedCase.findOne({
                where:{
                    case_id:req.body.case_id
                },
                include:[
                    {
                        model:UserProfileDetail
                    }
                ]
            });

            let check_assigned_lf = await sequelize.query(`SELECT first_name,middle_name,last_name,about,dob,gender,ethnicity,marital_status,profile_image,firm_name,firm_address,firm_phone_number,firm_email,bar_addmitance_date,bar_certificate,url,street,house,city,state,zip_code,country_region,id_type,id_front,id_back,phone_number,occupation,employer FROM case_litigation_firm_bids INNER JOIN user_profile_details ON case_litigation_firm_bids.user_id = user_profile_details.user_id WHERE case_litigation_firm_bids.case_id = ${req.body.case_id} AND status = 'accept'`);

            const list_nda_cases = await CaseNDA.findOne({
                where:{
                    case_id:req.body.case_id,
                    user_id:logged_in_user.userId
                }
            });

            res.status(200).json({'success':'true','data':qResult,'assigned_lawyer':list_assigned_lawyer,'lf_details':check_assigned_lf[0][0],'nda_avilable':list_nda_cases});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    listPlaintiffCasesByStatus: async (req,res) => {
        let user_errors = {};
        try {
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);

            if(validator.isEmpty(req.body.user_id)){
                user_errors.user_id = ['user id is required'];
            }

            if(!validator.isNumeric(req.body.user_id)){
                user_errors.user_id1 = ['user id must be a number'];
            }
            
            if(validator.isEmpty(req.body.case_status)){
                user_errors.status = ['status is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }
            
            let qResult = await UserCase.findAll({

                where:{
                    // case_poster_id:req.body.user_id,
                    case_poster_id:logged_in_user.userId,
                    case_status:req.body.case_status
                },

                include:[
                    {
                        model:Users,
                        attributes:{
                            exclude:['password','verification_code','createdAt','updatedAt']
                        }
                    },
                    {
                        model:CaseDocument,
                        attributes:{
                            exclude:['createdAt','updatedAt']
                        }
                    },
                    {
                        model:CaseLitigationFirmBid,
                        attributes:{
                            exclude:['createdAt','updatedAt']
                        }
                    }
                ]
            });
            
            if(!qResult){
                res.status(422).json({'success':'false','message':'records could not be retrieved'});
                return;
            }

            res.status(200).json({'success':'true','data':qResult});
            return;
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;   
        }
    },

    // for LF
    listCasesByStatus: async (req,res) => {
        let user_errors = {};
        try {
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            
            if(validator.isEmpty(req.body.case_id)){
                user_errors.case_id = ['user id is required'];
            }

            if(!validator.isNumeric(req.body.case_id)){
                user_errors.case_id1 = ['user id must be a number'];
            }
            
            if(validator.isEmpty(req.body.case_status)){
                user_errors.status = ['status is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }
            
            let qResult = await CaseLitigationFirmBid.findAll({

                where:{
                    case_id:req.body.case_id,
                    status:req.body.case_status
                },

                include:[
                    {
                        model:Users,
                        attributes:{
                            exclude:['password','verification_code','createdAt','updatedAt']
                        }
                    },
                    {
                        model:UserCase,
                        attributes:{
                            exclude:['createdAt','updatedAt']
                        }
                    },
                    {
                        model:CaseDocument,
                        attributes:{
                            exclude:['createdAt','updatedAt']
                        }
                    },
                    {
                        model:CompoundType,
                        attributes:{
                            exclude:['createdAt','updatedAt']
                        }
                    }
                ]
            });
            
            if(!qResult){
                res.status(422).json({'success':'false','message':'records could not be retrieved'});
                return;
            }

            res.status(200).json({'success':'true','data':qResult});
            return;
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;   
        }
    },

    // Plaintiff Case management
    listPlaintiffCasesByCaseStatus: async (req,res) => {
        try {
            let user_errors = {};
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            const offset1 = parseInt(req.body.offset);
            const limit = parseInt(req.body.limit);
            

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

            const list_user_cases = await UserCase.findAll({
                where:{
                    case_poster_id:logged_in_user.userId,
                    case_status:req.body.case_status,
                    published:'1',
                    active:'1'
                },
                include:[
                    {
                        model:CaseLitigationFirmBid
                    },
                    {
                        model:CaseFavourite
                    }
                ],
                order:[
                    ['id','desc']
                ],
                offset: offset1,
                limit: limit,
            });

            // const list_user_cases = await sequelize.query(`SELECT * FROM user_cases INNER JOIN case_litigation_firm_bids ON user_cases.id = case_litigation_firm_bids.case_id INNER JOIN user_profile_details ON case_litigation_firm_bids.user_id = user_profile_details.user_id WHERE user_cases.case_poster_id = ${logged_in_user.userId} AND user_cases.case_status = '${req.body.case_status}' AND published = '1' ORDER BY case_litigation_firm_bids.id DESC limit ${limit} offset ${offset1} `);

            const page_no = 0;
            const no_of_records_per_page = req.body.limit;
            const offset = (page_no-1) * no_of_records_per_page; 
            let no_of_records = null;
            if(req.body.case_status == 'waiting'){
                no_of_records = await UserCase.count({
                    where:{
                        case_poster_id:logged_in_user.userId,
                        case_status:req.body.case_status,
                        published:'1'
                    }
                });
            }else if(req.body.case_status == 'accept'){
                no_of_records = await UserCase.count({
                    where:{
                        case_poster_id:logged_in_user.userId,
                        case_status:req.body.case_status,
                        published:'1'
                    }
                });
            }else if(req.body.case_status == 'completed'){
                no_of_records = await UserCase.count({
                    where:{
                        case_poster_id:logged_in_user.userId,
                        case_status:req.body.case_status,
                        published:'1'
                    }
                });
            }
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

    // For Active Cases
    listPlaintiffCasesByCaseStatus2: async (req,res) => {
        try {
            let user_errors = {};
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            const offset1 = parseInt(req.body.offset);
            const limit = parseInt(req.body.limit);
            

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

            const list_user_cases = await sequelize.query(`SELECT * FROM user_cases INNER JOIN case_litigation_firm_bids ON user_cases.id = case_litigation_firm_bids.case_id INNER JOIN user_profile_details ON case_litigation_firm_bids.user_id = user_profile_details.user_id WHERE user_cases.case_poster_id = ${logged_in_user.userId} AND case_litigation_firm_bids.status = '${req.body.case_status}' AND published = '1' AND user_cases.active = '1' ORDER BY case_litigation_firm_bids.id DESC limit ${limit} offset ${offset1}`);

            const page_no = 0;
            const no_of_records_per_page = req.body.limit;
            const offset = (page_no-1) * no_of_records_per_page; 
            let no_of_records = null;
            if(req.body.case_status == 'waiting'){
                no_of_records = await UserCase.count({
                    where:{
                        case_poster_id:logged_in_user.userId,
                        case_status:req.body.case_status,
                        published:'1'
                    }
                });
            }else if(req.body.case_status == 'accept'){
                no_of_records = await UserCase.count({
                    where:{
                        case_poster_id:logged_in_user.userId,
                        case_status:req.body.case_status,
                        published:'1'
                    }
                });
            }else if(req.body.case_status == 'completed'){
                no_of_records = await UserCase.count({
                    where:{
                        case_poster_id:logged_in_user.userId,
                        case_status:req.body.case_status,
                        published:'1'
                    }
                });
            }
            const total_pages = Math.ceil(no_of_records / no_of_records_per_page);

            res.status(200).json({'success':'true','data':list_user_cases[0],'pages':total_pages,'no_of_records':no_of_records});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;  
        }
    },

    // Clicking on Open Auction 1st Step
    plaintiffOpenAuctionBiddingByCaseWithPagination: async (req,res) => {
        let user_errors = {};
        try {
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);

            // let qResult = await CaseLitigationFirmBid.findAll({

            //     where:{
            //         case_id:req.body.case_id,
            //         status:req.body.case_status
            //     },

            //     include:[
            //         {
            //             model:Users,
            //             attributes:{
            //                 exclude:['password','verification_code','createdAt','updatedAt']
            //             }
            //         },
            //     ]
            // });

            // res.status(200).json({'success':'true','data':qResult})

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
            
            const offset1 = parseInt(req.body.offset);
            const limit = parseInt(req.body.limit);
            const caseLitigationFirmBidData = await CaseLitigationFirmBid.findAll({
                offset: offset1,
                limit: limit,
                where:{
                    case_id:req.body.case_id,
                    status:req.body.case_status
                },

                include:[
                    {
                        model:Users,
                        attributes:{
                            exclude:['password','verification_code','createdAt','updatedAt']
                        }
                    },
                ]
            });

            const page_no = 0;
            const no_of_records_per_page = req.body.limit;
            const offset = (page_no-1) * no_of_records_per_page; 
            const response = await CaseLitigationFirmBid.count({});
            const total_pages = Math.ceil(response / no_of_records_per_page);
            res.status(200).json({'success':'true','data':caseLitigationFirmBidData,'pages':total_pages});

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;  
        }
    },

    // List all the Bids by LF 2nd Step
    listLFBidsOnCase: async (req,res) => {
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
                res.status(422).json({'success':'true','message':'error occured','errors':user_errors});
                return;
            }

            const offset1 = parseInt(req.body.offset);
            const limit = parseInt(req.body.limit);
            let get_all_users_raw = null;
            let check_case_status_query = null;
            let check_case_bid_status_query = null;
            let check_case_status = null;
            let check_case_bid_status = null;

            let compound_type = (req.body.compound_type ? `= ${req.body.compound_type}` : 'BETWEEN 1 AND 4');
            let ppc_from = 0;
            let ppc_to = 9999999999;
            let mrp_from = 0;
            let mrp_to = 9999999999;
            let fund_amount_sort = 'ASC';
            let interest_rate_sort = 'ASC';
            
            if(req.body.sort_funding){
                if(req.body.sort_funding == 'low to high'){
                    fund_amount_sort = 'DESC';
                }else{
                    fund_amount_sort = 'ASC';
                }
            }

            if(req.body.sort_fee){
                if(req.body.sort_fee == 'low to high'){
                    interest_rate_sort = 'DESC';
                }else{
                    interest_rate_sort = 'ASC';
                }
            }
 
            if(req.body.purchase_price_cap){
                let new_ppc = req.body.purchase_price_cap.split('-')
                ppc_from = new_ppc[0];
                ppc_to = new_ppc[1];
            }
            if(req.body.minimum_repayment){
                console.log(req.body.minimum_repayment);
                let new_mrp = req.body.minimum_repayment.split('-')
                mrp_from = new_mrp[0];
                mrp_to = new_mrp[1];
            }
            
            check_case_status_query = await UserCase.findOne({
                where:{
                    id:req.body.case_id,
                    case_status:'accept'
                }
            });

            check_case_bid_status_query = await CaseLitigationFirmBid.findAll({
                where:{
                    case_id:req.body.case_id,
                    plaintiff_signature:{
                        [Op.not]: null
                    }
                    // status:'accept'
                }
            });

            // console.log(check_case_bid_status_query[0].dataValues.id); return;

            if(check_case_bid_status_query[0]){
                check_case_bid_status = check_case_bid_status_query[0].dataValues.id; // If a Single Bid Accepted
            }
            check_case_status = (check_case_status_query ? 'accepted' : ''); // If Payment of Case has been made and case assigfned to a LF
            
            // get_all_users_raw = await sequelize.query(`SELECT * FROM case_litigation_firm_bids INNER JOIN user_profile_details ON case_litigation_firm_bids.user_id = user_profile_details.user_id WHERE case_litigation_firm_bids.case_id=${req.body.case_id} AND compound_type ${compound_type} AND purchase_price_cap BETWEEN ${ppc_from} AND ${ppc_to} AND minimum_repayment BETWEEN ${mrp_from} AND ${mrp_to} limit ${limit} offset ${offset1}`);
            get_all_users_raw = await sequelize.query(`SELECT *,case_litigation_firm_bids.status as status,case_litigation_firm_bids.id as bid_id, users.status as user_status,user_type FROM case_litigation_firm_bids INNER JOIN user_profile_details ON case_litigation_firm_bids.user_id = user_profile_details.user_id INNER JOIN users ON case_litigation_firm_bids.plaintiff_id = users.id INNER JOIN user_cases ON case_litigation_firm_bids.case_id = user_cases.id WHERE case_litigation_firm_bids.case_id=${req.body.case_id} AND compound_type ${compound_type} AND purchase_price_cap BETWEEN ${ppc_from} AND ${ppc_to} AND minimum_repayment BETWEEN ${mrp_from} AND ${mrp_to} limit ${limit} offset ${offset1}`);
            // get_all_users_raw = await sequelize.query(`SELECT *,case_litigation_firm_bids.status as status, users.status as user_status,user_type FROM case_litigation_firm_bids INNER JOIN user_profile_details ON case_litigation_firm_bids.user_id = user_profile_details.user_id INNER JOIN users ON case_litigation_firm_bids.plaintiff_id = users.id INNER JOIN user_cases ON case_litigation_firm_bids.case_id = user_cases.id  INNER JOIN case_favourites ON case_litigation_firm_bids.case_id = case_favourites.fav_case_id WHERE case_litigation_firm_bids.case_id=${req.body.case_id} AND compound_type ${compound_type} AND purchase_price_cap BETWEEN ${ppc_from} AND ${ppc_to} AND minimum_repayment BETWEEN ${mrp_from} AND ${mrp_to} limit ${limit} offset ${offset1}`);
            // get_all_users_raw = await sequelize.query(`SELECT *,case_litigation_firm_bids.status as status, users.status as user_status,user_type,case_favourites.id as fav_id, case_favourites.case_id as fav_case_id, case_favourites.plaintiff_id as fav_plaintiff_id,case_favourites.user_id as fav_user_id FROM case_litigation_firm_bids INNER JOIN user_profile_details ON case_litigation_firm_bids.user_id = user_profile_details.user_id INNER JOIN users ON case_litigation_firm_bids.plaintiff_id = users.id INNER JOIN user_cases ON case_litigation_firm_bids.case_id = user_cases.id INNER JOIN case_favourites ON case_litigation_firm_bids.case_id = case_favourites.fav_case_id WHERE case_litigation_firm_bids.case_id=${req.body.case_id} AND compound_type ${compound_type} AND purchase_price_cap BETWEEN ${ppc_from} AND ${ppc_to} AND minimum_repayment BETWEEN ${mrp_from} AND ${mrp_to} limit ${limit} offset ${offset1}`);

            if(validator.isEmpty(req.body.case_id)){
                user_errors.case_id = ['case id is required'];
                res.status(422).json({'success':'true','message':'error occured','errors':user_errors});
                return;
            }
            
            const page_no = 0;
            const no_of_records_per_page = req.body.limit;
            const offset = (page_no-1) * no_of_records_per_page;
            const response = await CaseLitigationFirmBid.count({
                where:{
                    case_id:req.body.case_id
                }
            });

            const total_pages = Math.ceil(response / no_of_records_per_page);

            res.status(200).json({'success':'true','data':get_all_users_raw[0],'case_accepted':check_case_status,'bid_accepted':check_case_bid_status,'pages':total_pages,'no_of_records':response});
            return;
            
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    // List all the Favourite Cases by LF
    listLFFavCase: async (req,res) => {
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

            if(validator.isEmpty(req.body.case_id)){
                user_errors.case_id = ['case id is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'true','message':'error occured','errors':user_errors});
                return;
            }

            const offset1 = parseInt(req.body.offset);
            const limit = parseInt(req.body.limit);
            let get_all_users_raw = null;
            
            // let compound_type = (req.body.compound_type ? `= ${req.body.compound_type}` : 'BETWEEN 1 AND 4');
            // let ppc_from = 0;
            // let ppc_to = 9999999999;
            // let mrp_from = 0;
            // let mrp_to = 9999999999;
            // let fund_amount_sort = 'ASC';
            // let interest_rate_sort = 'ASC';
            
            // if(req.body.sort_funding){
            //     if(req.body.sort_funding == 'low to high'){
            //         fund_amount_sort = 'DESC';
            //     }else{
            //         fund_amount_sort = 'ASC';
            //     }
            // }

            // if(req.body.sort_fee){
            //     if(req.body.sort_fee == 'low to high'){
            //         interest_rate_sort = 'DESC';
            //     }else{
            //         interest_rate_sort = 'ASC';
            //     }
            // }
    
            // if(req.body.purchase_price_cap){
            //     let new_ppc = req.body.purchase_price_cap.split('-')
            //     ppc_from = new_ppc[0];
            //     ppc_to = new_ppc[1];
            // }
            // if(req.body.minimum_repayment){
            //     console.log(req.body.minimum_repayment);
            //     let new_mrp = req.body.minimum_repayment.split('-')
            //     mrp_from = new_mrp[0];
            //     mrp_to = new_mrp[1];
            // }
            
            get_all_users_raw = await sequelize.query(`SELECT * FROM case_favourites INNER JOIN users ON users.id = case_favourites.user_id INNER JOIN user_profile_details ON user_profile_details.user_id = case_favourites.user_id INNER JOIN user_cases ON user_cases.id = case_favourites.case_id WHERE case_favourites.case_id=${req.body.case_id}`);
            
            
            const page_no = 0;
            const no_of_records_per_page = req.body.limit;
            const offset = (page_no-1) * no_of_records_per_page;
            const response = await CaseFavourite.count({
                where:{
                    case_id:req.body.case_id
                }
            });
            const total_pages = Math.ceil(response / no_of_records_per_page);

            res.status(200).json({'success':'true','data':get_all_users_raw[0],'pages':total_pages,'no_of_records':response});
            return;
            
        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    // Case NDA
    addNDA: async (req,res) => {
        
        try {
            
            let user_errors = {};
            let where_clause = {};
            let payload = {};
            let nda_signature_path = null;
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            const { case_id, plaintiff_id, nda_content, signature_date } = req.body;

            // console.log(req.files);
            // return;
            if(validator.isEmpty(case_id)){
                user_errors.case_id = ['case id is required'];
            }

            if(validator.isEmpty(plaintiff_id)){
                user_errors.plaintiff_id = ['plaintiff id is required'];
            }

            if(validator.isEmpty(signature_date)){
                user_errors.signature_date = ['signature date is required'];
            }

            if(!req.files){
                user_errors.nda_signature = ['signature date is required'];
            }
            // console.log(`${req.files[0].destination}${req.files[0].filename}`);
            nda_signature_path = (`${req.files[0].destination}${req.files[0].filename}`);

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            // Create a agreement document between plaintiff and MC
            const doc = new PDFDocument();
            let path1 = node_path.resolve(`./public/${plaintiff_id}/case_documents/${case_id}/${logged_in_user.userId}_${logged_in_user.userName}_nda.pdf`);
            doc.pipe(fs.createWriteStream(path1));

            let pdf_fonts = node_path.resolve('./public/fonts/New Aeonik Trials/aeoniktrial-regularitalic.otf')
            doc
            .font(pdf_fonts)
            .fontSize(12)
            .text(`${nda_content}`, 100, 100);
            doc.end();
            where_clause = {
                case_id:case_id,
                plaintiff_id:plaintiff_id,
                user_id:logged_in_user.userId
            },

            payload = {
                case_id:case_id,
                plaintiff_id:plaintiff_id,
                user_id:logged_in_user.userId,
                nda_content_path:path1,
                nda_signature_path:nda_signature_path,
                signature_date:signature_date
            }

            let add_nda = await CaseNDA.findOrCreate({
                where:where_clause,
                defaults:payload
            });

            if(!add_nda){
                user_errors.db_error ['nda could be added in database'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            res.status(201).json({'success':'true','message':'NDA added'});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    }
}