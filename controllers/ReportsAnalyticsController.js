import validator from 'validator';
import db from '../models/config.js';
const sequelize = db.sequelize;
const Users = db.Users;
const UserCase = db.UserCase;
const Category = db.Category;
const CaseLitigationFirmBid = db.CaseLitigationFirmBid;
const ProfileCaseCreationTime = db.ProfileCaseCreationTime;
import { Op } from 'sequelize';

export default {
        // Daily Active Users
        listDailyActiveUsers: async (req,res) => { // Common for All roles
            try {
    
                let list_new_reg_cases =  null;
                let new_data_array = [];
                const d = new Date();
                let day = d.getDate();
    
                let days_array = []
                for(let i = 1; i <= day; i++){
                    days_array.push(i)
                }
    
                for(let day1 of days_array){
                    // list_new_reg_cases = await sequelize.query(`SELECT (COUNT(*)/${day}) as day FROM daily_active_users WHERE reg_day = ${day}`);
                    list_new_reg_cases = await sequelize.query(`SELECT (COUNT(*)) as day FROM daily_active_users WHERE reg_day = ${day1}`);
                    new_data_array.push(list_new_reg_cases[0][0]);
                }
    
                res.status(200).json({'success':'true','data':new_data_array});
                return;
    
            } catch (error) {
                let exception_error = {};
                exception_error.exception_error = [error.message]
                res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
                return;
            }
        },
    
        // Total/average/median number of new users per month
        listNewRegisteredUsers: async (req,res) => { // Common for All roles
    
            try {    
    
                let list_new_reg_users =  null;
                let months = ['01','02','03','04','05','06','07','08','09','10','11','12'];
                let new_data_array = [];
                const d = new Date();
                let day = d.getDate();
    
                for(let month of months){
                    list_new_reg_users = await sequelize.query(`SELECT (COUNT(*)) as month FROM users WHERE reg_month = ${month}`);
                    new_data_array.push(list_new_reg_users[0][0]);
                }
    
                res.status(200).json({'success':'true','data':new_data_array});
                return;
                
            } catch (error) {
                let exception_error = {};
                exception_error.exception_error = [error]
                res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
                return;
            }
        },

        activeTimeSpentPerSession: async (req,res) => { // Common for All roles but Yet to be discussed
            try {
                
            } catch (error) {
                let exception_error = {};
                exception_error.exception_error = [error]
                res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
                return;
            }
        },

        // Plaintiff 3rd - Average/median time to create a case (from initial profile-creation until the point in which they need to provide ID)
        avgTimeProfileToCase: async (req,res) => { // This is the case for only 1st case creation after signing up
            try {
                
                // let current_date_time = new Date(new Date().getTime());
                // current_date_time = current_date_time.toString()
                const date_instance = new Date();
                const cur_date = date_instance.getDate();
                const cur_month = date_instance.getMonth();
                const cur_year = date_instance.getFullYear();
                const cur_hour = date_instance.getHours();
                const cur_minutes = date_instance.getMinutes();
                const cur_seconds = date_instance.getSeconds();
                let current_date_time = `${cur_year}/${cur_month+1}/${cur_date} ${cur_hour}:${cur_minutes}:${cur_seconds}`
                // const time_profile_to_case = await sequelize.query(`SELECT TIMEDIFF(to_time,from_time) as timed FROM profile_case_creation_times`);
                const time_profile_to_case = await sequelize.query(`SELECT TIMEDIFF(to_time,from_time) as timed FROM profile_case_creation_times WHERE from_time IS NOT NULL AND to_time IS NOT NULL`);
                // const time_profile_to_case = await sequelize.query(`SELECT TIMEDIFF(IFNULL(to_time,'${current_date_time}'),from_time) as timed FROM profile_case_creation_times`);
                
                // console.log('asdfsdaf');
                if(time_profile_to_case[0][0].timed != null){

                    let ti = time_profile_to_case[0];
                    let h = [];
                    let m = [];
                    let s = [];
                    let time_array = null;
                    for(let tim of ti){
                        time_array = tim.timed.split(':')
                        h.push(parseInt(time_array[0]))
                        m.push(parseInt(time_array[1]))
                        s.push(parseInt(time_array[2]))
                    }
                    
                    // return;
                    // Calculating Hours
                    let total_hours = h.reduce(hours);
                    function hours(total, num) {
                        return total + num;
                    }
                    
                    // Calculating Minutes
                    let total_minutes = m.reduce(minutes);
                    function minutes(total, num) {
                        return total + num;
                    }
                    
                    // Calculating Seconds
                    let total_seconds = s.reduce(seconds);
                    function seconds(total, num) {
                        return total + num;
                    }
                    
                    // total Hours / minutes in an hour(60) + total minutes + total seconds / seconds in a minute (60)
                    let result = (total_hours/60)+total_minutes+(total_seconds/60);
                    
                    res.status(200).json({'success':'true','message':'user profile case creation time in minutes','data':result.toFixed(2)});
                    return;
                }else{
                    res.status(422).json({'success':'true','message':'user profile case creation time in minutes','data':0});
                    return;
                }


            } catch (error) {
                let exception_error = {};
                exception_error.exception_error = [error.message]
                res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
                return;
            }
        },
    
        // Plaintiff 4th - Average/median/total of legal cases uploaded (daily/weekly/monthly) by case type
        listCaseCreated: async (req,res) => { // for Plaintiff
    
            try {    
    
                let list_new_reg_cases =  null;
                let months = ['01','02','03','04','05','06','07','08','09','10','11','12'];
                let new_data_array = [];
                const d = new Date();
                let day = d.getDate();
    
                const list_categories = await Category.findAll();
    
                // Average for per day
                let list_no_user_in_category_per_day = null;
                let list_no_user_in_category_per_week = null;
                let list_no_user_in_category_per_month = null;
    
                let new_list_no_user_in_category_per_day = [];
                let new_list_no_user_in_category_per_week = [];
                let new_list_no_user_in_category_per_month = [];
                let sng_per_day_record = {}
                let sng_per_week_record = {}
                let sng_per_month_record = {}
                for(let category of list_categories){
                    // list_no_user_in_category_per_day = await sequelize.query(`SELECT categories.name,(COUNT(user_cases.id)/${day}) as no_of_cases FROM user_cases INNER JOIN categories ON user_cases.category_id = categories.id WHERE category_id = ${category.id}`);
                    list_no_user_in_category_per_day = await sequelize.query(`SELECT(COUNT(id)/${day}) as no_of_cases FROM user_cases WHERE category_id = ${category.id}`);
                    sng_per_day_record = list_no_user_in_category_per_day[0][0];
                    sng_per_day_record.name = category.name;
                    new_list_no_user_in_category_per_day.push(sng_per_day_record);
                }
    
                // Average for per week
                for(let category of list_categories){
                    // list_no_user_in_category_per_week = await sequelize.query(`SELECT categories.name,(COUNT(user_cases.id)/7) as no_of_cases FROM user_cases INNER JOIN categories ON user_cases.category_id = categories.id WHERE category_id = ${category.id}`);
                    list_no_user_in_category_per_week = await sequelize.query(`SELECT (COUNT(user_cases.id)/7) as no_of_cases FROM user_cases WHERE category_id = ${category.id}`);
                    // new_list_no_user_in_category_per_week.push(category.name,list_no_user_in_category_per_week[0][0]);
                    sng_per_week_record = list_no_user_in_category_per_week[0][0];
                    sng_per_week_record.name = category.name;
                    new_list_no_user_in_category_per_week.push(sng_per_week_record);
                }
    
                // Average for per month
                for(let category of list_categories){
                    // list_no_user_in_category_per_month = await sequelize.query(`SELECT categories.name,(COUNT(user_cases.id)/30) as no_of_cases FROM user_cases INNER JOIN categories ON user_cases.category_id = categories.id WHERE category_id = ${category.id}`);
                    list_no_user_in_category_per_month = await sequelize.query(`SELECT (COUNT(user_cases.id)/30) as no_of_cases FROM user_cases WHERE category_id = ${category.id}`);
                    // new_list_no_user_in_category_per_month.push(category.name,list_no_user_in_category_per_month[0][0]);
                    sng_per_month_record = list_no_user_in_category_per_month[0][0];
                    sng_per_month_record.name = category.name;
                    new_list_no_user_in_category_per_month.push(sng_per_month_record);
                }
    
                res.status(200).json({'success':'true','per_day':new_list_no_user_in_category_per_day,'per_week':new_list_no_user_in_category_per_week,'per_month':new_list_no_user_in_category_per_month});
                return;
                
            } catch (error) {
                let exception_error = {};
                exception_error.exception_error = [error]
                res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
                return;
            }
        },

        // Plaintiff 5th - Number of users who create profile but do not upload cases
        listNoUsersNotUploadCase: async (req,res) => { // for plaintiff
            try {

                let cnt = 0;
                let no = null;
                let list_cases = null;
                let new_list_users = [];
                let list_users = await Users.findAll({

                    where:{
                        [Op.not]:[
                            {user_type:'admin'}
                        ]
                    }
                });

                if(list_users){
                    for(let user of list_users){

                        list_cases = await sequelize.query(`SELECT DISTINCT case_poster_id FROM user_cases WHERE case_poster_id = ${user.id}`);
                        if(list_cases[0].length){
                            new_list_users.push(list_cases[0]);
                            
                        }
                    }
                }
                
                no = ((list_users.length) - (new_list_users.length));
                res.status(200).json({'success':'true','message':'user case not uploaded','data':no});
                return;
                
            } catch (error) {
                let exception_error = {};
                exception_error.exception_error = [error]
                res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
                return;
            }
        },

        // Plaintiff 6th - Average/median number of shortlisted lawyers by case type (Next Phase)
        avgLawyerShLstByCategory: async (req,res) => {
            try {
                
            } catch (error) {
                let exception_error = {};
                exception_error.exception_error = [error]
                res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
                return;
            }
        },

        // 1st and 2nd Steps are common in all
        // Lawyer 3rd LF 3rd
        userProfileApprovalTime: async (req,res) => { // Common for Lawyer and LF
            try {

                let user_errors = {};
                const { user_type } = req.body;
                let result = 0;
                if(validator.isEmpty(user_type)){
                    user_errors.user_type = ['user type is required'];
                    res.status(422).json({'success':'true','message':'error occurred','errors':user_errors});
                    return;
                }

                const user_approved_at = await sequelize.query(`SELECT TIMEDIFF(approved_at,reg_at) as timed FROM users WHERE user_type = '${user_type}' AND approved_at IS NOT NULL`);
                console.log(user_approved_at[0]);
                if(user_approved_at[0].length > 0){
                    let ti = user_approved_at[0];
                    let h = [];
                    let m = [];
                    let s = [];
                    let time_array = null;
                    for(let tim of ti){
                        time_array = tim.timed.split(':');
                        h.push(parseInt(time_array[0]))
                        m.push(parseInt(time_array[1]))
                        s.push(parseInt(time_array[2]))
                        console.log(time_array);
                    }

                    console.log(h);
                    // Calculating Hours
                    let total_hours = h.reduce(hours);
                    function hours(total, num) {
                        return total + num;
                    }

                    // Calculating Minutes
                    let total_minutes = m.reduce(minutes);
                    function minutes(total, num) {
                        return total + num;
                    }

                    // Calculating Seconds
                    let total_seconds = s.reduce(seconds);
                    function seconds(total, num) {
                        return total + num;
                    }

                    result = (total_hours/60)+total_minutes+(total_seconds/60);
                }else{
                    result = 0
                }
                
                res.status(200).json({'success':'true','message':'user profile approval time in hours','data':result.toFixed(2)});
                return;

            } catch (error) {
                let exception_error = {};
                exception_error.exception_error = [error]
                res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
                return;
            }
        },

        // Lawyer 4th Common Step in Lawyer and LF roles
        // Time Spent on portal active action

        // Lawyer 5th Step is Common as LF's

        // Lawyer 6th 
        avgTimeLawyerAuctionAgreement: async (req,res) => { //This Step will be added in 2nd phase
            try {
                
            } catch (error) {
                let exception_error = {};
                exception_error.exception_error = [error]
                res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
                return;
            }
        },

        // Lawyer 7th
        bidsRatioWonByLawyer: async (req,res) => { // This Step will be added in 2nd phase
            try {
                
                const list_lawyers = await Users.findAll({
                    where:{
                        user_type:'lawyer'
                    }
                });


            } catch (error) {
                let exception_error = {};
                exception_error.exception_error = [error]
                res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
                return;
            }
        },

        // Lawyer 8th
        avgBidFeeByLawyer: async (req,res) => { // This Step will be added in 2nd phase
            try {
                
                const list_lawyers = await Users.findAll({
                    where:{
                        user_type:'lawyer'
                    }
                });


            } catch (error) {
                let exception_error = {};
                exception_error.exception_error = [error]
                res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
                return;
            }
        },

        // 1st and 2nd Steps are common in all
        // 3rd and 4th Step common in Lawyer and LF

        // 5th,6th,7th,8th will be implemented in Next Phase

        // LF 5th - (Note: please filter all LFs in order to make it LF specific or take a role from front end and make it post request, will be used for both Lawyer(in Next Phase) and LF (in 1st Phase)
        minMaxLFFeeByCaseType: async (req,res) => { // for now this is LF specific

            try {
                const d = new Date();
                let day = d.getDate();

                const list_categories = await Category.findAll();

                // Average for per day
                let list_min_max__avg_fee_category = null;
                // let list_min_fee_category = null;
                // let list_max_fee_category = null;
                // let list_avg_fee_category = null;

                let new_list_min_max_avg_fee_category = [];
                // let new_list_min__fee_category = [];
                // let new_list_max_fee_category = [];
                // let new_list_avg_fee_category = [];
                let sng_max_min_avg_record = {}

                for(let category of list_categories){
                    list_min_max__avg_fee_category = await sequelize.query(`SELECT MIN(interest_rate) as min_fee, MAX(interest_rate) as max_fee, AVG(interest_rate) as avg_fee FROM case_litigation_firm_bids WHERE category_id = ${category.id}`);
                    // new_list_min__fee_category.push(category.id,category.name,list_min_fee_category[0][0]);
                    sng_max_min_avg_record = list_min_max__avg_fee_category[0][0];
                    sng_max_min_avg_record.name = category.name
                    new_list_min_max_avg_fee_category.push(sng_max_min_avg_record);
                }

                // for(let category of list_categories){
                //     list_max_fee_category = await sequelize.query(`SELECT MAX(interest_rate) as max_fee FROM case_litigation_firm_bids WHERE category_id = ${category.id}`);
                //     new_list_max_fee_category.push(category.id,category.name,list_max_fee_category[0][0]);
                // }

                // for(let category of list_categories){
                //     list_avg_fee_category = await sequelize.query(`SELECT AVG(interest_rate) as avg_fee FROM case_litigation_firm_bids WHERE category_id = ${category.id}`);
                //     new_list_avg_fee_category.push(category.id,category.name,list_avg_fee_category[0][0]);
                // }

                // res.status(200).json({'success':'true','min_fee':new_list_min__fee_category,'max_fee':new_list_max_fee_category,'avg_fee':new_list_avg_fee_category});
                res.status(200).json({'success':'true','feese':new_list_min_max_avg_fee_category});
                return;

            } catch (error) {
                let exception_error = {};
                exception_error.exception_error = [error]
                res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
                return;
            }
        },

        // 6th LF
        avgTimeLFAuctionAgreement: async (req,res) => {
            try {

                const lf_auction_agrrement_sum_time = await sequelize.query(`SELECT TIMEDIFF(to_time,from_time) as timed from time_btw_auction_agreements`);
                let ti = lf_auction_agrrement_sum_time[0];
                let h = [];
                let m = [];
                let s = [];
                let time_array = null;
                for(let tim of ti){
                    time_array = tim.timed.split(':');
                    h.push(parseInt(time_array[0]))
                    m.push(parseInt(time_array[1]))
                    s.push(parseInt(time_array[2]))
                }

                // Calculating Hours
                let total_hours = h.reduce(hours);
                function hours(total, num) {
                    return total + num;
                }

                // Calculating Minutes
                let total_minutes = m.reduce(minutes);
                function minutes(total, num) {
                    return total + num;
                }

                // Calculating Seconds
                let total_seconds = s.reduce(seconds);
                function seconds(total, num) {
                    return total + num;
                }

                // total Hours / minutes in an hour(60) + total minutes + total seconds / seconds in a minute (60)
                let result = (total_hours/60)+total_minutes+(total_seconds/60);
                
                res.status(200).json({'success':'true','message':'lf auction agreement avg hours','data':Math.round(result)});
                return;
            } catch (error) {
                let exception_error = {};
                exception_error.exception_error = [error]
                res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
                return;
            }
        },

        // LF 6th - Average/median time between LF auction closing and signing an agreement
        // 6th Step of Lawyer can be reused for this by taking user type from FE and making POST request 
        // 7th Step of Lawyer can be reused for this by taking user type from FE and making POST request 
        percentageBidsWonByLFs: async (req,res) => {
            try {
                
                let total_bids_count = await CaseLitigationFirmBid.count();
                let total_accepted_bids_count = await CaseLitigationFirmBid.count({
                    where:{
                        status:'accept'
                    }
                });

                let calculate_bids_percentage = (total_bids_count / total_accepted_bids_count);
                res.status(200).json({'success':'true','data':calculate_bids_percentage});
                return;

            } catch (error) {
                let exception_error = {};
                exception_error.exception_error = [error]
                res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
                return;
            }
        },

        // 8th Step of Lawyer can be reused for this by taking user type from FE and making POST request  
        avgInterestRateBidByLfs: async (req,res) => {
            try {
                
                let avg_interest_rate_by_lfs = await sequelize.query(`SELECT AVG(interest_rate) avg_interest_rate FROM case_litigation_firm_bids`);

                res.status(200).json({'success':'true','data':avg_interest_rate_by_lfs[0]});
                return;
                
            } catch (error) {
                let exception_error = {};
                exception_error.exception_error = [error]
                res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
                return;
            }
        },

        listShortListedLFs: async (req,res) => { // Plaintiff
    
            try {
        
                let list_short_listed_lfs =  null;
                let months = ['01','02','03','04','05','06','07','08','09','10','11','12'];
                let new_data_array = [];
                const d = new Date();
                let day = d.getDate();
    
                for(let month of months){
                    list_short_listed_lfs = await sequelize.query(`SELECT COUNT(*) as month FROM case_litigation_firm_bids WHERE reg_month = ${month} AND status = 'accept'`);
                    new_data_array.push(list_short_listed_lfs[0][0]);
                }
    
                res.status(200).json({'success':'true','data':new_data_array});
                return;
                
            } catch (error) {
                let exception_error = {};
                exception_error.exception_error = [error]
                res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
                return;
            }
        },

        percentageBidWonByLF: async (req,res) => {
            try {
                
                let total_bids = await CaseLitigationFirmBid.count();
                let won_bids = await CaseLitigationFirmBid.count({
                    where:{
                        status:'accept'
                    }
                });

                let calc_percentage = ((won_bids / total_bids) * 100);
                calc_percentage = calc_percentage.toFixed(2);
                res.status(200).json({'success':'true','message':'% bids won by LF','data':calc_percentage});
                return;

            } catch (error) {
                let exception_error = {};
                exception_error.exception_error = [error]
                res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
                return;
            }
        }
}