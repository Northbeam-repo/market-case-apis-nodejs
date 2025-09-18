import { Op } from 'sequelize';
import validator from 'validator';
import db from '../models/config.js';
const HelpAndSupport = db.HelpAndSupport;

export default {

    addHelpAndSupport: async (req,res) => {

        const user_errors = {};
        try {    
            const {heading, description} = req.body;
            
            const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || null;

            if(validator.isEmpty(heading)){
                user_errors.heading = ['heading is required'];
            }

            if(heading.length >= 252){
                user_errors.heading = ['heading text length must be less than 250 characters'];
            }

            if(validator.isEmpty(description)){
                user_errors.description = ['description is required'];
            }

            if(Object.keys(user_errors).length != 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }
            
            const help_and_support_payload ={
                'heading': heading,
                'description': description
            }
            await HelpAndSupport.create(help_and_support_payload)
            .then((response)=>{
                res.status(200).json({'success':'true','message':'record added'});
                return
            }).catch((error)=>{
                res.status(422).json({'success':'false','errors':error});
                return;
            });
        } catch (error) {
            res.status(422).json({'success':'false','message':'error occurred','errors':error.message});
            return;
        }

    },

    updateHelpAndSupport: async (req,res) => {

        const user_errors = {};
        try {    
            const {id, heading, description} = req.body;
            
            if(validator.isEmpty(id)){
                user_errors.id = ['id is required'];
            }

            if(validator.isEmpty(heading)){
                user_errors.heading = ['heading is required'];
            }

            if(validator.isEmpty(description)){
                user_errors.description = ['description is required'];
            }

            if(Object.keys(user_errors).length != 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }
            
            const help_and_support_payload = {
                heading: heading,
                description: description
            }

            await HelpAndSupport.update(help_and_support_payload,{
                where:{
                    id:id
                }
            })
            .then((response)=>{
                res.status(200).json({'success':'true','message':'record updated'});
                return
            }).catch((error)=>{
                res.status(422).json({'success':'false','errors':error});
                return;
            });
        } catch (error) {
            res.status(422).json({'success':'false','message':'error occurred','errors':error.message});
            return;
        }

    },

    deleteHelpAndSupport: async (req,res) => {

        try {    

            await HelpAndSupport.destroy({
                where:{
                    id:req.params.id
                }
            }).then((response)=>{
                res.status(200).json({'success':'true','message':'record deleted'});
                return
            }).catch((error)=>{
                res.status(422).json({'success':'false','errors':error});
                return;
            });
        } catch (error) {
            res.status(422).json({'success':'false','message':'error occurred','errors':error.message});
            return;
        }

    },

    listAllHelpAndSupportWithPagination: async (req,res) => {

        try {

            let user_errors = {};
            let helpAndSupportData = null;
            if(validator.isEmpty(req.body.offset)){
                user_errors.offset = ['offset is required'];
            }

            if(validator.isEmpty(req.body.limit)){
                user_errors.limit = ['limit is required'];
            }

            
            if(Object.keys(user_errors).length != 0){
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }
            
            const offset1 = parseInt(req.body.offset);
            const limit = parseInt(req.body.limit);
            const page_no = 0;
            const no_of_records_per_page = req.body.limit;
            const offset = (page_no-1) * no_of_records_per_page; 
            let response = null;
            if(req.body.search_key.length >= 1){
                helpAndSupportData = await HelpAndSupport.findAll({
                    where:{
                        heading:{[Op.like]:`%${req.body.search_key}%`}
                    },
                    offset: offset1,
                    limit: limit
                });
                response = await HelpAndSupport.count({
                    where:{
                        heading:{[Op.like]:`%${req.body.search_key}%`}
                    }
                });
            }else{
                helpAndSupportData = await HelpAndSupport.findAll({
                    offset: offset1,
                    limit: limit
                });
                response = await HelpAndSupport.count({});
            }
    
    
            const total_pages = Math.ceil(response / no_of_records_per_page);
            res.status(200).json({'success':'true','data':helpAndSupportData,'pages':total_pages});
            return

        } catch (error) {
            res.status(422).json({'success':'false','message':'error occurred','errors':error.message});
            return;
        }

    },

    listSingleHelpAndSupportBySearch: async (req,res) => {
        let user_errors = {};

        if(validator.isEmpty(req.body.search)){
            user_errors.search = ['search term is required'];
            res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
            return;
        }
        
        await HelpAndSupport.findAll({    
            where:{    
                [Op.or]: {
                    heading: {
                        [Op.like]: `%${req.body.search}%`
                    },
                    
                    description: {
                        [Op.like]: `%${req.body.search}%`
                    }
                }
            }
        }).then((response)=>{
            res.status(200).json({'success':'true','data':response});
        }).catch((error)=>{
            res.status(200).json({'success':'false','errors':error});
        });
    },

    listSingleHelpAndSupportById: async (req,res) => {

        let user_errors = {};
        if(validator.isEmpty(req.params.id)){
            user_errors.search = ['please provide a valid ID'];
            res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
            return;
        }
        
        await HelpAndSupport.findOne({    
            where:{    
                id: req.params.id
            }
        }).then((response)=>{
            res.status(200).json({'success':'true','data':response});
        }).catch((error)=>{
            res.status(200).json({'success':'false','errors':error});
        });

    },

    updateContentFeedBack: async (req,res) => {
        let user_errors = {};
        try {
            if((req.body.hasOwnProperty('yes') && req.body.yes.length <= 0) || (req.body.hasOwnProperty('no') && req.body.no.length <= 0)){
                user_errors.feed_back = ['please provide value for feed back'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }
            
            if(req.body.yes){
                
                const feedback_result_count = await HelpAndSupport.findOne({
                    where: {
                        id:req.params.id
                    },
                    attributes:{
                        include:['helpful']
                    }
                });
                
                let total_count = (feedback_result_count.helpful+1)
                let total_count_payload = {
                    helpful: total_count
                }

                const update_feedback_result = await HelpAndSupport.update(total_count_payload,{
                    where:{
                        id:req.params.id
                    }
                });

                if(!update_feedback_result){
                    user_errors.db_error = ['feedback could not be updated'];
                    res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                    return;
                }

                res.status(200).json({'success':'true','message':'feedback updated'});
                return;

            }else if(req.body.no){

                const feedback_result_count = await HelpAndSupport.findOne({
                    where: {
                        id:req.params.id
                    },
                    attributes:{
                        include:['not_helpful']
                    }
                });

                let total_count = (feedback_result_count.not_helpful+1)
                let total_count_payload = {
                    not_helpful: total_count
                }

                const update_feedback_result = await HelpAndSupport.update(total_count_payload,{
                    where:{
                        id:req.params.id
                    }
                });

                if(!update_feedback_result){
                    user_errors.db_error = ['feedback could not be updated'];
                    res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                    return;
                }

                res.status(200).json({'success':'true','message':'feedback updated'});
                return;
            }else{
                user_errors.fields = ['please provide field'];
                res.status(422).json({'success':'false','message':'field error','errors':user_errors});
                return;
            }

        } catch(error) {
            res.status(422).json({'success':'false','message':'error occurred','errors':error.message});
            return;
        }

    }
}