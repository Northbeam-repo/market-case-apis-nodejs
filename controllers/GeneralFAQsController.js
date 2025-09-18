import validator from "validator";
import db from '../models/config.js';
import { Op } from "sequelize";
const GeneralFaq = db.GeneralFaq;
const GeneralFaqsCategory = db.GeneralFaqsCategory;

export default {

    listAllGeneralCategories: async (req,res) => {
        await GeneralFaqsCategory.findAll().then((response)=>{
            res.status(200).json({'success':'true','data':response});
        }).catch((error)=>{
            res.status(500).json({'success':'false','message':error.message});
        });
    },

    listAllGeneralFaqsByCategory: async (req,res) => {
        
        const user_errors = {};
        try {
            
            if(validator.isEmpty(req.params.category_id)){
                user_errors.search = ['please provide a valid ID'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }
            
            await GeneralFaq.findAll({
                where:{
                    faq_category_id:req.params.category_id
                }
            }).then((response)=>{
                res.status(200).json({'success':'true','data':response});
            }).catch((error)=>{
                res.status(500).json({'success':'false','message':error.message});
            });
        } catch (error) {
            user_errors.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
            return;            
        }
    },

    listAllGeneralFaqs: async (req,res) => {
        
        const user_errors = {};
        try {
            await GeneralFaq.findAll().then((response)=>{
                res.status(200).json({'success':'true','data':response});
            }).catch((error)=>{
                res.status(500).json({'success':'false','message':error.message});
            });
        } catch (error) {
            user_errors.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
            return;            
        }
    },

    listGeneralFAQsAdmin: async (req,res) => {
        let user_errors = {};
        try {

            // res.status(200).json(req.body);
            // return;
            const offset1 = parseInt(req.body.offset);
            const limit = parseInt(req.body.limit);

            if(validator.isEmpty(req.body.offset)){
                user_errors.offset = ['offset is required for pagination'];
            }

            if(validator.isEmpty(req.body.limit)){
                user_errors.limit = ['limit is required for pagination'];
            }
            
            let all_categories = [];
            let list_categories = await GeneralFaqsCategory.findAll({attributes:['id']});
            let where_clause = null;
            
            for(let category of list_categories){
                all_categories.push(category.id);
            }
            
            // where_clause = {
            // }
            
            if(req.body.search_key.length >= 1){
                where_clause = {
                    question: {
                        [Op.like]: `%${req.body.search_key}%`
                    },
                    faq_category_id:(req.body.category_id ? req.body.category_id : all_categories),
                }
            }else{
                where_clause = {
                    faq_category_id:(req.body.category_id ? req.body.category_id : all_categories),
                }
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'true','message':'error occured','errors':user_errors});
                return;
            }

            const list_general_faqs = await GeneralFaq.findAll({
                where:where_clause,
                order:[
                    ['id','ASC']
                ],
                offset: offset1,
                limit: limit,
            });
        
            const no_of_records = await GeneralFaq.count({
                where:where_clause
            });
            const page_no = 0;
            const no_of_records_per_page = req.body.limit;
            const offset = (page_no-1) * no_of_records_per_page; 
            const total_pages = Math.ceil(no_of_records / no_of_records_per_page);

            res.status(200).json({'success':'true','data':list_general_faqs,'pages':total_pages,'no_of_records':no_of_records});
            return;
        } catch (error) {
            user_errors.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
            return;
        }
    },

    addGeneralFaq: async (req,res) => {

        const user_errors = {};
        try {    
            const {question, answer, faq_category_id} = req.body;
            
            if(validator.isEmpty(question)){
                user_errors.question = ['question is required'];
            }

            if(question.length >= 252){
                user_errors.question = ['question text length must be less than 250 characters'];
            }

            if(validator.isEmpty(answer)){
                user_errors.answer = ['answer is required'];
            }

            if(validator.isEmpty(faq_category_id)){
                user_errors.faq_category_id = ['faq category id is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            const general_faq_payload = {
                question: question,
                answer: answer,
                faq_category_id: faq_category_id
            }

            const general_faq_result = await GeneralFaq.create(general_faq_payload);
            if(!general_faq_result){
                user_errors.db_error = ['faq can not be added'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }
            
            res.status(201).json({'success':'true','message':'faq added'});
            return;

        } catch (error) {
            user_errors.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
            return;
        }
    },

    updateGeneralFaq: async (req,res) => {
        const user_errors = {};
        try {    
            const {question, answer, faq_category_id} = req.body;
            let id = req.params.id;
            
            if(validator.isEmpty(question)){
                user_errors.question = ['question is required'];
            }

            if(validator.isEmpty(answer)){
                user_errors.answer = ['answer is required'];
            }

            if(validator.isEmpty(faq_category_id)){
                user_errors.faq_category_id = ['faq category id is required'];
            }
            
            if(validator.isEmpty(id)){
                user_errors.id = ['faq id is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            const update_general_faq_payload = {
                question: question,
                answer: answer,
                faq_category_id: faq_category_id
            }

            const general_faq_result = await GeneralFaq.update(update_general_faq_payload,{
                where:{
                    id:req.params.id
                }
            });
            
            if(!general_faq_result){
                user_errors.db_error = ['faq can not be updated'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }
            
            res.status(201).json({'success':'true','message':'faq updated'});
            return;

        } catch (error) {
            user_errors.exception_error = [error.message];
            res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
            return;
        }
    },

    deleteSingleGeneralFaq: async (req,res) => {
        await GeneralFaq.destroy({
            where:{
                id:req.params.id
            }
        }).then((response)=>{
            res.status(200).json({'success':'true','data':'FAQ deleted'});
        }).catch((error)=>{
            res.status(500).json({'success':'false','message':error.message});
        });
    },

}