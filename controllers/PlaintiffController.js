import validator from 'validator';
import { Op } from 'sequelize';
import decodeJwtToken from '../utils/decode-jwt-token.js';
import db from '../models/config.js';
const LawyerAssignedCase = db.LawyerAssignedCase;
const UserProfileDetail = db.UserProfileDetail;
const Users = db.Users;
const CaseActivity = db.CaseActivity;

export default {

    listLawyer: async (req,res) => {
        let exception_error = {};
        try {
            
            const lawyer_data = await Users.findAll({
                // where:{
                //     user_type:'lawyer'
                // },
                // include:[
                //     {
                //         model:UserProfileDetail
                //     }
                // ]


                where:{    
                    user_type:'lawyer',
                    [Op.or]: {
                        name: {
                            [Op.like]: `%${req.body.search}%`
                        }
                    }
                },
                include:[
                    {
                        model:UserProfileDetail
                    }
                ],
                attributes:{
                    exclude:['password','verification_code']
                }
            });

            res.status(200).json({'success':'true','data':lawyer_data});
            return;

        } catch (error) {
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    },

    // Assignin Lawyer to Case
    assignLawyer: async (req,res) => {

        let exception_error = {};
        let user_errors = {};
        
        let logged_in_user = null;            
        logged_in_user = decodeJwtToken(req,res);

        try {
            
            const { lawyer_id, case_id } = req.body;

            if(validator.isEmpty(lawyer_id)){
                user_errors.lawyer_id = ['lawyer is required'];
            }

            if(validator.isEmpty(case_id)){
                user_errors.case_id = ['case is required'];
            }

            if(Object.keys(user_errors).length > 0){
                res.status(200).json({'success':'true','message':'error occurred','errors':user_errors});
                return;
            }

            const payload = {
                lawyer_id:lawyer_id,
                case_id:case_id,
                plaintiff_id:logged_in_user.userId
            }

            const check_if_exist = await LawyerAssignedCase.findOne({
                where:payload
            });

            if(check_if_exist == null){
                await LawyerAssignedCase.destroy({
                    where:{
                        case_id:case_id,
                        plaintiff_id:logged_in_user.userId
                    }
                });
            

                const lawyer_data = await LawyerAssignedCase.create(payload);

                const update_activity_lawyer = await CaseActivity.update({
                    lawyer_id:lawyer_id
                },{
                    where:{
                        case_id:case_id
                    }
                });

                if(!lawyer_data){
                    user_errors.db_error = ['case could not be assigned'];
                    res.status(201).json({'success':true,'message':'error occurred','errors':user_errors});
                    return;
                }
            }

            res.status(200).json({'success':'true','message':'case assigned'});
            return;

        } catch (error) {
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    }
}