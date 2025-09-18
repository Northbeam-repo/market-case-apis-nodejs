import bcrypt from 'bcrypt';
import fs from 'fs';
import validator from 'validator';
import decodeJwtToken from '../utils/decode-jwt-token.js';
import db from "../models/config.js";

const Users = db.Users;
const UserProfileDetail = db.UserProfileDetail;
const LawyerAssignedCase = db.LawyerAssignedCase;
const UserCase = db.UserCase;

import mailer from '../utils/mailer.js';
const dir_path = 'public/';

export default {

    listAssignedCases: async (req,res) => {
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

            const list_assigned_cases = await LawyerAssignedCase.findAll({
                where:{
                    lawyer_id:logged_in_user.userId
                },
                include:[
                    {
                        model:UserCase,
                        where:{
                            active:'1'
                        }
                    },
                    {
                        model:UserProfileDetail
                    }
                ],
                offset: offset1,
                limit: limit,
            });

            const no_of_records = await LawyerAssignedCase.count({
                where:{
                    lawyer_id:logged_in_user.userId
                },
            });

            const page_no = 0;
            const no_of_records_per_page = limit;
            const offset = (page_no-1) * no_of_records_per_page; 
            let total_pages = Math.ceil(no_of_records / no_of_records_per_page);
            total_pages = total_pages ? total_pages : 1;

            res.status(200).json({'success':'true','data':list_assigned_cases,'total_pages':total_pages,'no_of_records':no_of_records});
            return;

        } catch (error) {
            let exception_error = {};
            exception_error.exception_error = [error.message];
            res.status(422).json({'message':'exception error','errors':exception_error});
            return;
        }
    }
}