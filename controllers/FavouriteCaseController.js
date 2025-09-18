import validator from 'validator';
import db from '../models/config.js';
import decodeJwtToken from '../utils/decode-jwt-token.js';
const CaseFavourite = db.CaseFavourite;
const UserCase = db.UserCase;
const Users = db.Users;
const CaseDocument = db.CaseDocument;
const CompoundType = db.CompoundType;
const UserProfileDetail = db.UserProfileDetail;

export default {

    addCaseToFavourite: async (req,res) => {
        let user_errors = {};
        try {

            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            const {case_id, plaintiff_id} = req.body;

            let check_pending_status = await Users.findOne({
                where:{
                    id:logged_in_user.userId
                }
            });

            if(check_pending_status.dataValues.status == 'pending'){
                user_errors.pending_profile_status = ['your profile is pending, please contact admin@marketcase.com'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            if(validator.isEmpty(case_id)){
                user_errors.case_id = ['case id is required'];
            }

            if(validator.isEmpty(plaintiff_id)){
                user_errors.plaintiff_id = ['plaintiff id is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occured','errors':user_errors});
                return;
            }

            const payload = {
                case_id : case_id,
                user_id : logged_in_user.userId,
                plaintiff_id:plaintiff_id
            }

            const add_favourite_result = await CaseFavourite.findOrCreate({
                where:payload,
                default:payload
            });

            if(!add_favourite_result){
                user_errors.db_error = ['case could not be added to favourites'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            res.status(200).json({'success':'true','message':'case added to favourites'});
            return;
            
        } catch (error) {
            user_errors.email = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':user_errors});
            return;
        }
    },

    delCaseToFavourite: async (req,res) => {

        try {
            let user_errors = {};
            let logged_in_user = null;            
            logged_in_user = decodeJwtToken(req,res);
            const {id} = req.body;

            if(validator.isEmpty(id)){
                user_errors.id = ['id is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(422).json({'success':'false','message':'error occured','errors':user_errors});
                return;
            }

            // const payload = {
            //     case_id : case_id,
            //     user_id : logged_in_user.userId
            // }

            const payload = {
                id : id
            }

            const del_favourite_result = await CaseFavourite.destroy({
                where:payload
            });

            if(!del_favourite_result){
                user_errors.db_error = ['case could not be deleted from favourites'];
                res.status(422).json({'success':'false','message':'error occurred','errors':user_errors});
                return;
            }

            res.status(200).json({'success':'true','message':'case deleted from favourites'});
            return;
            
        } catch (error) {
            let exception_error = {};
            exception_error.exception = [error.message];
            res.status(422).json({'success':'false','message':'exception error','errors':exception_error});
            return;
        }
    },

    listAllFavouriteCases : async (req,res) => {

        try {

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

            let where_clause = {};
            where_clause = {
                user_id:logged_in_user.userId
            }
            const list_favourite_cases = await CaseFavourite.findAll({
                where:where_clause,
                include:[
                    {
                        model:UserCase
                    },
                    {
                        model:Users
                    },
                    {
                        model:UserProfileDetail
                    },
                    {
                        model:CaseDocument
                    }
                ],
                // order:[
                //     ['amount_required',sort_funding],
                //     ['bid_duration_date',sort_remaining_time]
                // ],
                offset:offset1,
                limit:limit
            });

            const page_no = 0;
            const no_of_records_per_page = req.body.limit;
            const offset = (page_no-1) * no_of_records_per_page; 
            const response = await CaseFavourite.count({
                where:where_clause
            });

            const total_pages = Math.ceil(response / no_of_records_per_page);

            res.status(200).json({'success':'true','data':list_favourite_cases,'total_pages':total_pages});
            return;

            // res.status(200).json({'success':'true','data':list_favourite_cases});
            // return;


            // .then((response)=>{
            //     res.status(200).json({'success':'true','data':response});
            //     return;
            // }).catch((error)=>{
            //     res.status(200).json({'success':'true','data':response});
            //     return;
            // });

        }catch(error) {
            let exception_error = {};
            exception_error.error = [error.message]
            res.status(200).json({'success':'false','message':'error occurred','errors':exception_error});
            return;
        };
    }
}